/**
 * Contextual tutorial hint tracker with safe save-state persistence.
 * Tracks learned actions so each hint is shown only when relevant and never repeated.
 */
const CONTEXTUAL_HINTS = Object.freeze([
  {
    id: "move",
    badge: "HINT · MOVE",
    title: "Move Around",
    desktop: "Use WASD or Arrow keys to walk through the SecureTech office.",
    touch: "Drag the bottom-left joystick to walk through the SecureTech office."
  },
  {
    id: "interact",
    badge: "HINT · INTERACT",
    title: "Talk & Inspect",
    desktop: "Press E (or click) near an employee or glowing terminal to interact.",
    touch: "Tap INTERACT (or tap directly) near an employee or terminal."
  },
  {
    id: "followPath",
    badge: "HINT · WAYFINDING",
    title: "Follow Objective Path",
    desktop: "Follow the dotted path and top-right minimap toward your active objective.",
    touch: "Follow the dotted path and minimap toward your active objective."
  },
  {
    id: "inventory",
    badge: "HINT · EVIDENCE",
    title: "Check Inventory",
    desktop: "Press I to inspect collected evidence and security items.",
    touch: "Tap ITEMS to inspect collected evidence and security items."
  },
  {
    id: "journal",
    badge: "HINT · LOG",
    title: "Open Mission Journal",
    desktop: "Click the objective bar (or LOG) anytime to review mission details.",
    touch: "Tap the objective bar anytime to review full mission details."
  }
]);

class ContextualTutorial {
  constructor(savedState = null) {
    this.learned = {
      move: false,
      interact: false,
      followPath: false,
      inventory: false,
      journal: false
    };
    this.skipped = false;
    this.restore(savedState);
  }

  restore(savedState) {
    if (!savedState || typeof savedState !== "object") return;
    if (savedState.skipped === true) this.skipped = true;
    const learned = savedState.learned && typeof savedState.learned === "object"
      ? savedState.learned
      : {};
    for (const key of Object.keys(this.learned)) {
      if (learned[key] === true) {
        this.learned[key] = true;
      }
    }
  }

  saveState() {
    return {
      skipped: this.skipped,
      learned: { ...this.learned }
    };
  }

  markLearned(id) {
    if (!(id in this.learned) || this.learned[id]) return false;
    this.learned[id] = true;
    return true;
  }

  skipAll() {
    if (this.skipped) return false;
    this.skipped = true;
    return true;
  }

  reset() {
    this.skipped = false;
    for (const key of Object.keys(this.learned)) {
      this.learned[key] = false;
    }
  }

  isDone() {
    return this.skipped || Object.values(this.learned).every(Boolean);
  }

  /**
   * Returns the most relevant unlearned hint for the current gameplay context,
   * or null if all hints are learned/skipped or none apply right now.
   */
  getRelevantHint(context = {}) {
    if (this.skipped) return null;
    if (!this.learned.move) {
      return CONTEXTUAL_HINTS[0];
    }
    if (!this.learned.interact && context.nearInteractable) {
      return CONTEXTUAL_HINTS[1];
    }
    if (!this.learned.followPath && context.hasRemoteObjective) {
      return CONTEXTUAL_HINTS[2];
    }
    if (!this.learned.inventory && context.hasCollectedItem) {
      return CONTEXTUAL_HINTS[3];
    }
    if (!this.learned.journal && context.hasCompletedObjective) {
      return CONTEXTUAL_HINTS[4];
    }
    return null;
  }
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { ContextualTutorial, CONTEXTUAL_HINTS };
}
