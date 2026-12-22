const fs = require("fs");
let src = fs.readFileSync("insider-alert/dialogue.js", "utf8").replace(/\r\n/g, "\n");

const oldConstructor = `class DialogueSystem {
  constructor({ quests, inventory, onChange = () => {} }) {
    this.quests = quests;
    this.inventory = inventory;
    this.onChange = onChange;
    this.panel = document.getElementById("dialogue-panel");
    this.kind = document.getElementById("dialogue-kind");
    this.speaker = document.getElementById("dialogue-speaker");
    this.text = document.getElementById("dialogue-text");
    this.choices = document.getElementById("dialogue-choices");
    this.challengeEvidence = document.getElementById("challenge-evidence");
    this.portrait = document.getElementById("dialogue-portrait");
    this.mode = null;
    this.currentNpc = null;
    this.currentObject = null;
    this.activeChallenge = null;
    this.challengeFeedback = null;
    this.selectedApprovals = new Set();
    this.sequenceOrder = [];
    this.lineIndex = 0;
    this.storyDecisionId = null;
    this.customChallengeHandler = null;
    this.customCompleteCallback = null;
  }`;

const newConstructor = `class DialogueSystem {
  constructor({ quests, inventory, soundFx = null, onChange = () => {} }) {
    this.quests = quests;
    this.inventory = inventory;
    this.soundFx = soundFx;
    this.onChange = onChange;
    this.panel = document.getElementById("dialogue-panel");
    this.kind = document.getElementById("dialogue-kind");
    this.speaker = document.getElementById("dialogue-speaker");
    this.text = document.getElementById("dialogue-text");
    this.textWrap = document.getElementById("dialogue-text-wrap");
    this.nextIndicator = document.getElementById("dialogue-next-indicator");
    this.logButton = document.getElementById("dialogue-log-button");
    this.logDrawer = document.getElementById("dialogue-log-drawer");
    this.choices = document.getElementById("dialogue-choices");
    this.challengeEvidence = document.getElementById("challenge-evidence");
    this.portrait = document.getElementById("dialogue-portrait");
    this.mode = null;
    this.currentNpc = null;
    this.currentObject = null;
    this.activeChallenge = null;
    this.challengeFeedback = null;
    this.selectedApprovals = new Set();
    this.sequenceOrder = [];
    this.lineIndex = 0;
    this.storyDecisionId = null;
    this.customChallengeHandler = null;
    this.customCompleteCallback = null;

    this.history = [];
    this.chunks = [];
    this.chunkIndex = 0;
    this.charIndex = 0;
    this.typingTimer = null;
    this.isTyping = false;
    this.emphasisTimer = null;
    this.textSpeed = this.loadTextSpeed();

    if (this.textWrap) {
      this.textWrap.addEventListener("click", () => this.advanceOrSkip());
    }
    if (this.logButton) {
      this.logButton.addEventListener("click", () => this.toggleHistoryLog());
    }
    this.handleKeyDown = this.handleKeyDown.bind(this);
    document.addEventListener("keydown", this.handleKeyDown);
  }

  loadTextSpeed() {
    try {
      const saved = typeof localStorage !== "undefined" ? localStorage.getItem("insider-alert-text-speed") : null;
      return ["slow", "normal", "fast", "instant"].includes(saved) ? saved : "normal";
    } catch {
      return "normal";
    }
  }

  setTextSpeed(speed) {
    if (["slow", "normal", "fast", "instant"].includes(speed)) {
      this.textSpeed = speed;
    }
  }

  getCharsPerSecond() {
    return { slow: 22, normal: 45, fast: 85, instant: Infinity }[this.textSpeed] || 45;
  }

  getVoicePitch() {
    if (!this.currentNpc || !this.currentNpc.id) return 420;
    let hash = 0;
    for (let i = 0; i < this.currentNpc.id.length; i++) {
      hash = (hash * 31 + this.currentNpc.id.charCodeAt(i)) % 220;
    }
    return 320 + hash;
  }

  splitIntoChunks(text, maxLen = 140) {
    const clean = String(text || "").trim();
    if (!clean || clean.length <= maxLen) return [clean];
    const words = clean.split(/\\s+/);
    const chunks = [];
    let current = "";
    for (const word of words) {
      const candidate = current ? current + " " + word : word;
      if (candidate.length > maxLen && current) {
        chunks.push(current);
        current = word;
      } else {
        current = candidate;
      }
    }
    if (current) chunks.push(current);
    return chunks;
  }

  recordHistory(speaker, text) {
    const clean = String(text || "").trim();
    if (!clean) return;
    const last = this.history[this.history.length - 1];
    if (last && last.speaker === speaker && last.text === clean) return;
    this.history.push({ speaker: speaker || "SYSTEM", text: clean });
    if (this.history.length > 10) this.history.shift();
    this.renderHistoryLog();
  }

  toggleHistoryLog() {
    if (!this.logDrawer || !this.logButton) return;
    const opening = this.logDrawer.classList.contains("hidden");
    this.logDrawer.classList.toggle("hidden", !opening);
    this.logButton.setAttribute("aria-expanded", String(opening));
    if (opening) this.renderHistoryLog();
  }

  renderHistoryLog() {
    if (!this.logDrawer) return;
    this.logDrawer.replaceChildren();
    if (this.history.length === 0) {
      const empty = document.createElement("p");
      empty.className = "dialogue-log-entry";
      empty.textContent = "No dialogue recorded yet.";
      this.logDrawer.appendChild(empty);
      return;
    }
    for (const entry of this.history) {
      const p = document.createElement("p");
      p.className = "dialogue-log-entry";
      const strong = document.createElement("strong");
      strong.textContent = entry.speaker + ": ";
      p.appendChild(strong);
      p.appendChild(document.createTextNode(entry.text));
      this.logDrawer.appendChild(p);
    }
    this.logDrawer.scrollTop = this.logDrawer.scrollHeight;
  }

  stopTypewriter() {
    if (this.typingTimer !== null) {
      window.clearInterval(this.typingTimer);
      this.typingTimer = null;
    }
    this.isTyping = false;
    if (this.portrait) this.portrait.classList.remove("is-talking");
  }

  setDisplayedText(fullText, options = {}) {
    this.stopTypewriter();
    const speakerName = this.speaker ? this.speaker.textContent : "SYSTEM";
    this.recordHistory(speakerName, fullText);
    this.chunks = this.splitIntoChunks(fullText, 140);
    this.chunkIndex = 0;

    if (this.portrait && (options.emphasis || String(fullText).includes("!"))) {
      this.portrait.classList.add("is-emphasis");
      window.clearTimeout(this.emphasisTimer);
      this.emphasisTimer = window.setTimeout(() => {
        if (this.portrait) this.portrait.classList.remove("is-emphasis");
      }, 450);
    }
    this.startChunkTypewriter();
  }

  startChunkTypewriter() {
    this.stopTypewriter();
    const chunk = this.chunks[this.chunkIndex] || "";
    const reducedMotion = typeof document !== "undefined" && document.body &&
      document.body.classList.contains("reduced-motion");
    const cps = this.getCharsPerSecond();
    if (!Number.isFinite(cps) || reducedMotion || chunk.length === 0) {
      this.text.textContent = chunk;
      this.charIndex = chunk.length;
      this.updateNextIndicator();
      return;
    }

    this.charIndex = 0;
    this.text.textContent = "";
    this.isTyping = true;
    if (this.portrait) this.portrait.classList.add("is-talking");
    this.updateNextIndicator();

    const intervalMs = Math.max(12, Math.round(1000 / cps));
    const pitch = this.getVoicePitch();
    this.typingTimer = window.setInterval(() => {
      this.charIndex += 1;
      this.text.textContent = chunk.slice(0, this.charIndex);
      if (this.soundFx && this.charIndex % 3 === 1 && chunk[this.charIndex - 1] !== " ") {
        this.soundFx.playVoiceBlip(pitch);
      }
      if (this.charIndex >= chunk.length) {
        this.stopTypewriter();
        this.updateNextIndicator();
      }
    }, intervalMs);
  }

  updateNextIndicator() {
    if (!this.nextIndicator) return;
    const hasMoreChunks = this.chunkIndex < this.chunks.length - 1;
    this.nextIndicator.classList.toggle("hidden", !this.isTyping && !hasMoreChunks);
  }

  advanceOrSkip() {
    if (!this.isOpen) return;
    const chunk = this.chunks[this.chunkIndex] || "";
    if (this.isTyping) {
      this.stopTypewriter();
      this.text.textContent = chunk;
      this.charIndex = chunk.length;
      this.updateNextIndicator();
      return;
    }
    if (this.chunkIndex < this.chunks.length - 1) {
      this.chunkIndex += 1;
      this.startChunkTypewriter();
      return;
    }
    const buttons = Array.from(this.choices.querySelectorAll("button"));
    if (buttons.length === 1) {
      buttons[0].click();
    } else if (buttons.length > 1) {
      buttons[0].focus();
    }
  }

  handleKeyDown(event) {
    if (!this.isOpen) return;
    const buttons = Array.from(this.choices.querySelectorAll("button:not([disabled])"));
    if (event.key >= "1" && event.key <= "4") {
      const idx = parseInt(event.key, 10) - 1;
      if (buttons[idx]) {
        event.preventDefault();
        buttons[idx].click();
      }
      return;
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (buttons.length === 0) return;
      event.preventDefault();
      const currentIdx = buttons.indexOf(document.activeElement);
      const delta = event.key === "ArrowDown" ? 1 : -1;
      const nextIdx = currentIdx === -1
        ? 0
        : (currentIdx + delta + buttons.length) % buttons.length;
      buttons[nextIdx].focus();
      return;
    }
    if ((event.key === " " || event.key === "Enter") && this.isTyping) {
      event.preventDefault();
      this.advanceOrSkip();
    }
  }`;

if (!src.includes(oldConstructor)) throw new Error("oldConstructor not found");
src = src.replace(oldConstructor, newConstructor);

const replacements = [
  [
    "    this.text.textContent = lines[this.lineIndex];",
    "    this.setDisplayedText(lines[this.lineIndex]);"
  ],
  [
    "        this.text.textContent = recorded.consequence;",
    "        this.setDisplayedText(recorded.consequence);"
  ],
  [
    `    this.text.textContent = this.storyDecisionId === "initial_response"
      ? "What do you do with the unverified alert?"
      : this.storyDecisionId === "evidence_handling"
        ? "How should the personal device be handled?"
        : "How will you conduct the interview?";`,
    `    const promptText = this.storyDecisionId === "initial_response"
      ? "What do you do with the unverified alert?"
      : this.storyDecisionId === "evidence_handling"
        ? "How should the personal device be handled?"
        : "How will you conduct the interview?";
    this.setDisplayedText(promptText, { emphasis: true });`
  ],
  [
    "        this.text.textContent = recorded.consequence;",
    "        this.setDisplayedText(recorded.consequence);"
  ],
  [
    "    this.text.textContent = object.description;",
    "    this.setDisplayedText(object.description);"
  ],
  [
    "    this.text.textContent = challenge.scenario;",
    "    this.setDisplayedText(challenge.scenario);"
  ],
  [
    "    this.text.textContent = result.explanation;",
    "    this.setDisplayedText(result.explanation, { emphasis: !result.isCorrect });"
  ],
  [
    `  addChoice(label, handler) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.addEventListener("click", handler);
    this.choices.appendChild(button);
  }

  close() {
    this.mode = null;`,
    `  addChoice(label, handler) {
    const button = document.createElement("button");
    button.type = "button";
    const num = this.choices.children.length + 1;
    const alreadyPrefixed = /^([1-4]\\.|[A-D]\\.)\\s/.test(label);
    button.textContent = alreadyPrefixed || num > 4 ? label : num + ". " + label;
    button.addEventListener("click", handler);
    this.choices.appendChild(button);
  }

  close() {
    this.stopTypewriter();
    if (this.logDrawer) this.logDrawer.classList.add("hidden");
    if (this.logButton) this.logButton.setAttribute("aria-expanded", "false");
    this.mode = null;`
  ]
];

for (const [from, to] of replacements) {
  if (!src.includes(from)) throw new Error("Missing target in dialogue.js: " + from);
  src = src.replace(from, to);
}

fs.writeFileSync("insider-alert/dialogue.js", src, "utf8");
console.log("Updated dialogue.js successfully");
