class UI {
  constructor() {
    this.menu = document.getElementById("main-menu");
    this.storyIntroPanel = document.getElementById("story-intro-panel");
    this.pauseMenu = document.getElementById("pause-menu");
    this.inventoryPanel = document.getElementById("inventory-panel");
    this.hud = document.getElementById("hud");
    this.scoreValue = document.getElementById("score-value");
    this.desktopHint = document.getElementById("desktop-hint");
    this.touchControls = document.getElementById("touch-controls");
    this.rotateHint = document.getElementById("rotate-hint");
    this.continueButton = document.getElementById("continue-button");
    this.startButton = document.getElementById("start-button");
    this.menuLearningStatus = document.getElementById("menu-learning-status");
    this.tutorialBanner = document.getElementById("tutorial-banner");
    this.tutorialStepBadge = document.getElementById("tutorial-step-badge");
    this.tutorialStepTitle = document.getElementById("tutorial-step-title");
    this.tutorialStepInstruction = document.getElementById("tutorial-step-instruction");
    this.tutorialStepChecks = document.getElementById("tutorial-step-checks");
    this.toastElement = document.getElementById("toast");
    this.questTracker = document.getElementById("quest-tracker");
    this.questTitle = document.getElementById("quest-title");
    this.questObjectives = document.getElementById("quest-objectives");
    this.navigationWidget = document.getElementById("navigation-widget");
    this.navArrow = document.getElementById("nav-arrow");
    this.navLabel = document.getElementById("nav-label");
    this.interactionPrompt = document.getElementById("interaction-prompt");
    this.missionNotification = document.getElementById("mission-notification");
    this.journalPanel = document.getElementById("journal-panel");
    this.journalContent = document.getElementById("journal-content");
    this.resultsPanel = document.getElementById("results-panel");
    this.resultsContent = document.getElementById("results-content");
    this.resultsTitle = document.getElementById("results-title");
    this.missionCompletePanel = document.getElementById("mission-complete-panel");
    this.missionCompleteEyebrow = document.getElementById("mission-complete-eyebrow");
    this.missionCompleteTitle = document.getElementById("mission-complete-title");
    this.missionCompleteContent = document.getElementById("mission-complete-content");
    this.emergencyAlertPanel = document.getElementById("emergency-alert-panel");
    this.missionProgressLabel = document.getElementById("mission-progress-label");
    this.overallProgressLabel = document.getElementById("overall-progress-label");
    this.missionProgressBar = document.getElementById("mission-progress-bar");
    this.emergencyObjectiveLabel = document.getElementById("emergency-objective-label");
    this.currentRoom = "";
    this.currentNavigationText = "";
    this.currentNavigationBearing = null;
    this.toastTimer = 0;
    this.notificationTimer = 0;
    this.touchDevice = false;
    this.gameVisible = false;
    this.updateInputMode();
    document.getElementById("quest-tracker-toggle").addEventListener("click", event => {
      const button = event.currentTarget;
      const content = this.questObjectives;
      const expanded = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", String(!expanded));
      content.classList.toggle("hidden", expanded);
      document.getElementById("quest-toggle-icon").textContent = expanded ? "+" : "−";
    });
    document.getElementById("minimap-toggle").addEventListener("click", event => {
      const button = event.currentTarget;
      const expanded = button.classList.toggle("expanded");
      button.setAttribute("aria-expanded", String(expanded));
      button.setAttribute("aria-label", expanded ? "Minimize minimap" : "Expand minimap");
    });
    window.addEventListener("orientationchange", () => this.updateInputMode());
    window.addEventListener("resize", () => this.updateInputMode());
    if (window.screen.orientation &&
        typeof window.screen.orientation.addEventListener === "function") {
      window.screen.orientation.addEventListener("change", () => this.updateInputMode());
    }
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", () => this.updateInputMode());
    }
  }

  showGame() {
    this.gameVisible = true;
    this.menu.classList.add("hidden");
    this.pauseMenu.classList.add("hidden");
    this.hud.classList.remove("hidden");
    document.getElementById("minimap-toggle").classList.remove("hidden");
    this.showQuestTracker(true);
    this.updateInputMode();
    this.updateOrientationHint();
  }

  showStoryIntro() {
    this.storyIntroPanel.classList.remove("hidden");
  }

  hideStoryIntro() {
    this.storyIntroPanel.classList.add("hidden");
  }

  showMainMenu() {
    this.gameVisible = false;
    this.menu.classList.remove("hidden");
    this.pauseMenu.classList.add("hidden");
    this.hud.classList.add("hidden");
    document.getElementById("minimap-toggle").classList.add("hidden");
    this.showQuestTracker(false);
    this.navigationWidget.classList.add("hidden");
    this.touchControls.classList.add("hidden");
    this.updateOrientationHint();
  }

  showPause() {
    this.inventoryPanel.classList.add("hidden");
    this.pauseMenu.classList.remove("hidden");
  }

  showQuestTracker(visible) {
    this.questTracker.classList.toggle("hidden", !visible);
  }

  renderQuest(quests) {
    const mission = quests.activeMission;
    this.overallProgressLabel.textContent = "Overall " + quests.overallProgressPercent + "%";
    if (!mission) {
      this.questTitle.textContent = "STORY COMPLETE";
      this.questObjectives.textContent = "All five chapters complete · Trusted Investigator badge unlocked.";
      this.missionProgressLabel.textContent = "100%";
      this.missionProgressBar.value = 100;
      this.emergencyObjectiveLabel.classList.add("hidden");
      return;
    }
    this.questTitle.textContent = quests.isTutorial
      ? "TUTORIAL · " + mission.title.toUpperCase()
      : "CHAPTER " + quests.currentChapter + " · " + mission.title.toUpperCase();
    const percent = quests.missionProgressPercent(mission.id);
    this.missionProgressLabel.textContent = percent + "%";
    this.missionProgressBar.value = percent;
    const emergencyObjective = quests.emergencyActive && quests.emergencyStage !== "decision";
    this.emergencyObjectiveLabel.classList.toggle("hidden", !emergencyObjective);
    this.emergencyObjectiveLabel.textContent = emergencyObjective
      ? "ALERT · Investigate Security Dashboard" : "";
    this.questObjectives.replaceChildren();
    const summary = document.createElement("p");
    summary.textContent = mission.description;
    this.questObjectives.appendChild(summary);
    const list = document.createElement("ul");
    const progress = quests.missionProgress(mission.id);
    for (const objective of mission.objectives) {
      const item = document.createElement("li");
      item.className = progress[objective.id] ? "done" : "";
      const detailButton = document.createElement("button");
      detailButton.type = "button";
      detailButton.className = "objective-detail";
      detailButton.textContent = objective.text;
      detailButton.addEventListener("click", () => {
        this.showToast(mission.description + " " + objective.text);
      });
      item.appendChild(detailButton);
      list.appendChild(item);
    }
    if (progress.challengeComplete) {
      const item = document.createElement("li");
      item.textContent = mission.challenge.title || "Mission challenge complete.";
      item.className = "done";
      list.appendChild(item);
    } else if (quests.canStartChallenge()) {
      const item = document.createElement("li");
      item.textContent = "Inspect the marked object to start the challenge.";
      list.appendChild(item);
    }
    this.questObjectives.appendChild(list);
  }

  setNavigation(objective, distance, bearing) {
    const active = Boolean(objective && Number.isFinite(distance) && Number.isFinite(bearing));
    this.navigationWidget.classList.toggle("hidden", !active);
    if (!active) {
      this.currentNavigationText = "";
      this.currentNavigationBearing = null;
      return;
    }
    const text = objective + " · " + distance + " m";
    if (text !== this.currentNavigationText) {
      this.currentNavigationText = text;
      this.navLabel.textContent = text;
    }
    const angleDelta = this.currentNavigationBearing === null ? Infinity :
      Math.abs(((bearing - this.currentNavigationBearing + 540) % 360) - 180);
    if (angleDelta > 0.8) {
      this.currentNavigationBearing = bearing;
      this.navArrow.style.transform = "rotate(" + bearing + "deg)";
    }
  }

  setInteractionPrompt(label) {
    const active = Boolean(label);
    this.interactionPrompt.classList.toggle("hidden", !active);
    this.interactionPrompt.textContent = active ? "E / TAP · " + label : "";
  }

  showMissionNotification(message, isFinal = false) {
    this.missionNotification.classList.remove("evidence-discovery");
    this.missionNotification.textContent = message;
    this.missionNotification.classList.remove("hidden");
    window.clearTimeout(this.notificationTimer);
    if (!isFinal) {
      this.notificationTimer = window.setTimeout(() => {
        this.missionNotification.classList.add("hidden");
      }, 3200);
    }
  }

  showEvidenceDiscovery(name) {
    this.showMissionNotification("EVIDENCE PRESERVED · " + name);
    this.missionNotification.classList.remove("evidence-discovery");
    void this.missionNotification.offsetWidth;
    this.missionNotification.classList.add("evidence-discovery");
  }

  hideMissionNotification() {
    this.missionNotification.classList.add("hidden");
    window.clearTimeout(this.notificationTimer);
  }

  renderJournal(quests) {
    this.journalContent.replaceChildren();
    for (const mission of MISSION_DATA) {
      const section = document.createElement("section");
      section.className = "journal-mission" +
        (quests.completedMissions.includes(mission.id) ? " completed" : "");
      const title = document.createElement("h3");
      title.textContent = "Chapter " + mission.id + ": " + mission.title;
      const description = document.createElement("p");
      description.textContent = mission.description;
      const list = document.createElement("ul");
      const progress = quests.missionProgress(mission.id);
      for (const objective of mission.objectives) {
        const row = document.createElement("li");
        row.textContent = (progress[objective.id] ? "✓ " : "• ") + objective.text;
        list.appendChild(row);
      }
      const storyChoices = Object.entries(STORY_DECISION_DATA)
        .filter(([, decision]) => decision.chapter === mission.id)
        .map(([decisionId]) => quests.getStoryDecision(decisionId))
        .filter(Boolean);
      for (const choice of storyChoices) {
        const row = document.createElement("li");
        row.textContent = "Decision: " + choice.label + " Outcome: " + choice.consequence;
        list.appendChild(row);
      }
      const status = document.createElement("p");
      status.textContent = quests.missionProgressPercent(mission.id) + "% complete · ";
      status.textContent = quests.completedMissions.includes(mission.id)
        ? status.textContent + "Chapter completed · records available to review"
        : status.textContent + (mission.id === quests.state.currentMission
          ? "In progress"
          : mission.id > quests.state.currentMission ? "Locked" : "Completed");
      section.append(title, description, list, status);
      this.journalContent.appendChild(section);
    }
  }

  showResults(quests) {
    this.resultsContent.replaceChildren();
    const evaluation = quests.getStoryEvaluation();
    this.resultsTitle.textContent = evaluation.rating === "Evidence-led and fair"
      ? "Trusted Investigator"
      : "Investigation Review";
    const summary = document.createElement("p");
    summary.textContent = "Security Points: " + quests.score +
      " · Chapters completed: " + quests.completedChapters.length + " / " + MISSION_DATA.length +
      " · Overall progress: " + quests.overallProgressPercent + "%" +
      " · Final rank: " + quests.rank;
    this.resultsContent.appendChild(summary);
    const finding = document.createElement("p");
    finding.className = "final-finding";
    finding.textContent = "Finding: Daniel transferred project drafts to a personal device without authorization. The evidence does not establish malicious intent. The delayed request workflow and stale service-account mapping need remediation.";
    this.resultsContent.appendChild(finding);
    const assessment = document.createElement("section");
    assessment.className = "story-assessment";
    const assessmentTitle = document.createElement("h3");
    assessmentTitle.textContent = "Investigation evaluation · " + evaluation.rating;
    const assessmentSummary = document.createElement("p");
    assessmentSummary.textContent = evaluation.summary;
    assessment.append(assessmentTitle, assessmentSummary);
    evaluation.decisions.forEach(({ choice }) => {
      const decision = document.createElement("p");
      decision.className = choice.risk > 0 ? "decision-at-risk" : "decision-protected";
      decision.textContent = choice.impact + ": " + choice.consequence;
      assessment.appendChild(decision);
    });
    this.resultsContent.appendChild(assessment);
    const badge = document.createElement("p");
    badge.textContent = "Achievement: " + quests.achievements.join(", ");
    this.resultsContent.appendChild(badge);
    const learning = document.createElement("ul");
    MISSION_DATA.forEach(mission => {
      const item = document.createElement("li");
      item.textContent = "Chapter " + mission.id + " · " + mission.learningSummary;
      learning.appendChild(item);
    });
    this.resultsContent.appendChild(learning);
    this.resultsPanel.classList.remove("hidden");
  }

  hideResults() {
    this.resultsPanel.classList.add("hidden");
  }

  showMissionComplete(mission, nextMission, quests) {
    this.missionCompleteEyebrow.textContent = "CHAPTER " + mission.id + " COMPLETE";
    this.missionCompleteTitle.textContent = mission.title;
    this.missionCompleteContent.replaceChildren();
    const learning = document.createElement("p");
    learning.textContent = mission.learningSummary;
    const score = document.createElement("p");
    score.textContent = "Security Points: " + quests.score +
      (quests.achievements.includes(mission.achievement)
        ? " · Achievement: " + mission.achievement
        : " · Review the lesson to earn the mission badge.");
    const next = document.createElement("p");
    next.textContent = nextMission
      ? "Next chapter: " + nextMission.title
      : "All five chapters complete. Your final findings are ready.";
    this.missionCompleteContent.append(learning, score, next);
    this.missionCompletePanel.classList.remove("hidden");
  }

  hideMissionComplete() {
    this.missionCompletePanel.classList.add("hidden");
  }

  showEmergencyAlert() {
    this.emergencyAlertPanel.classList.remove("hidden");
  }

  hideEmergencyAlert() {
    this.emergencyAlertPanel.classList.add("hidden");
  }

  showJournal() {
    this.journalPanel.classList.remove("hidden");
  }

  hideJournal() {
    this.journalPanel.classList.add("hidden");
  }

  hidePause() {
    this.pauseMenu.classList.add("hidden");
  }

  showInventory() {
    this.inventoryPanel.classList.remove("hidden");
  }

  hideInventory() {
    this.inventoryPanel.classList.add("hidden");
  }

  isPortrait() {
    return window.matchMedia("(orientation: portrait)").matches;
  }

  updateInputMode() {
    this.touchDevice =
      window.matchMedia("(pointer: coarse)").matches ||
      navigator.maxTouchPoints > 0 ||
      window.matchMedia("(max-width: 700px)").matches;
    this.desktopHint.classList.toggle("hidden", this.touchDevice);
    this.touchControls.classList.toggle("hidden", !this.touchDevice || !this.gameVisible);
    this.updateOrientationHint();
  }

  updateOrientationHint() {
    const portrait = this.touchDevice && this.isPortrait();
    this.rotateHint.classList.toggle("hidden", !portrait);
  }

  showContinue(hasSave) {
    this.continueButton.classList.toggle("hidden", !hasSave);
  }

  updateLearningMenuState(unlocked, progressPercent = 0) {
    if (this.startButton) {
      this.startButton.textContent = unlocked ? "Story Mode" : "Story Mode (Locked)";
      this.startButton.classList.toggle("is-locked", !unlocked);
    }
    if (this.menuLearningStatus) {
      this.menuLearningStatus.textContent = unlocked
        ? "TRAINING COMPLETE · STORY MODE UNLOCKED"
        : "COMPLETE LEARNING CENTER & TUTORIAL TO UNLOCK STORY MODE (" + progressPercent + "%)";
      this.menuLearningStatus.classList.toggle("unlocked", unlocked);
    }
  }

  showTutorialBanner(step, instruction, checks = []) {
    if (!this.tutorialBanner) return;
    this.tutorialStepBadge.textContent = "TUTORIAL · STEP " + step.letter;
    this.tutorialStepTitle.textContent = step.title;
    this.tutorialStepInstruction.textContent = instruction;
    this.tutorialStepChecks.replaceChildren();
    checks.forEach(check => {
      const chip = document.createElement("span");
      chip.className = "tutorial-check-chip" + (check.done ? " done" : "");
      chip.textContent = (check.done ? "✓ " : "○ ") + check.label;
      this.tutorialStepChecks.appendChild(chip);
    });
    this.tutorialBanner.classList.remove("hidden");
  }

  hideTutorialBanner() {
    if (this.tutorialBanner) this.tutorialBanner.classList.add("hidden");
  }

  setRoomName(name) {
    if (this.currentRoom === name) return;
    this.currentRoom = name;
    document.getElementById("room-name").textContent = name;
  }

  showToast(message) {
    this.toastElement.textContent = message;
    this.toastElement.classList.remove("hidden");
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toastElement.classList.add("hidden");
    }, 2400);
  }

  setScore(score) {
    this.scoreValue.textContent = String(score);
  }
}
