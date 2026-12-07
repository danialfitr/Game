const SIDE_QUEST_DATA = [
  {
    id: "clean-desk-policy",
    title: "Clean Desk Policy",
    description: "Help the office team secure unattended documents and workstation information.",
    location: "Open Office · Clean Desk Checklist",
    discovery: "Inspect the Clean Desk Checklist in the Open Office.",
    reward: 30,
    learning: "Physical security and confidentiality",
    steps: [
      {
        title: "Secure the unattended report",
        interactionObjectId: "clean-desk-checklist",
        interactionLabel: "Inspect the marked report desk.",
        prompt: "A printed report marked CONFIDENTIAL is unattended at a desk. What should happen?",
        evidence: "The report contains fictional employee information and is not being used.",
        answers: [
          "Place it in an approved locked cabinet or secure document tray.",
          "Leave it on the desk so its owner can find it.",
          "Take it home to keep it safe."
        ],
        correct: 0,
        explanation: "Store unattended confidential records in an approved secure location.",
        consequences: [
          "",
          "An unattended confidential report remains exposed. Secure it using the approved storage procedure.",
          "Taking company information home is not an approved storage method. Use the designated secure cabinet."
        ]
      },
      {
        title: "Protect the unlocked workstation",
        interactionObjectId: "clean-desk-workstation",
        interactionLabel: "Inspect the marked unattended workstation.",
        prompt: "A workstation showing a confidential screen is unattended. What is the appropriate response?",
        evidence: "The employee is away from the desk and the screen is still accessible.",
        answers: [
          "Lock the workstation using the approved procedure and notify its owner.",
          "Read the open records to identify who owns them.",
          "Leave the session open because the employee will return."
        ],
        correct: 0,
        explanation: "Locking an unattended workstation prevents unauthorized viewing while respecting the approved process.",
        consequences: [
          "",
          "Browsing another person's records exposes private information. Lock the screen without inspecting the content.",
          "An open confidential screen can be viewed by others. Follow the workstation-locking policy."
        ]
      },
      {
        title: "Dispose of a working note",
        interactionObjectId: "clean-desk-disposal",
        interactionLabel: "Inspect the marked document-disposal station.",
        prompt: "A draft containing confidential details is no longer needed. How should it be disposed of?",
        evidence: "The note is a real work document, not a general office handout.",
        answers: [
          "Use the approved secure-disposal container.",
          "Put it in an open recycling bin.",
          "Photograph it before throwing it away."
        ],
        correct: 0,
        explanation: "Use the company's secure disposal method so confidential details cannot be recovered or redistributed.",
        consequences: [
          "",
          "An open recycling bin is not a secure disposal method for confidential records.",
          "Making a photo creates another copy and increases exposure. Use approved secure disposal."
        ]
      }
    ]
  },
  {
    id: "phishing-detective",
    title: "Phishing Detective",
    description: "Review fictional messages and decide which suspicious emails should be reported.",
    location: "Open Office · Email Review Terminal",
    discovery: "Inspect the Email Review Terminal in the Open Office.",
    reward: 40,
    learning: "Security awareness and phishing prevention",
    steps: [
      {
        title: "Review the urgent account warning",
        prompt: "An unexpected message uses a look-alike sender address and urges you to sign in through an unfamiliar link. What should you do?",
        evidence: "Sender: support@securetech-alerts.example · Context: no matching support request",
        answers: ["Report it using the approved phishing-report channel.", "Click the link to check whether the warning is real."],
        correct: 0,
        explanation: "A look-alike sender and unexpected sign-in request are warning signs. Report it without following the link.",
        consequences: ["", "Following an unexpected sign-in link may expose an account. Report the message through the approved channel."]
      },
      {
        title: "Check a routine benefits notice",
        prompt: "A benefits update comes from the organization's verified HR address, matches an expected notice, and contains no request for credentials. Should it be reported as phishing?",
        evidence: "Sender: benefits@securetech.example · Context: a scheduled company-wide benefits update",
        answers: ["Report it as phishing based only on the fact that it contains a link.", "Do not report it as phishing; use the known HR portal if you need to verify it."],
        correct: 1,
        explanation: "Use the sender and context together. This expected, verified notice is not suspicious based on the information provided.",
        consequences: [
          "A link alone does not establish that a message is phishing. Consider the verified sender and expected context.",
          ""
        ]
      },
      {
        title: "Review the payroll change request",
        prompt: "A message claiming to be from payroll asks you to open an attachment and urgently change payment details. What should you do?",
        evidence: "Sender: payroll-team@securetech-payroll.example · Context: no scheduled payroll change",
        answers: ["Report the unexpected request and verify it through a known, separate company channel.", "Open the attachment because the message says it is urgent."],
        correct: 0,
        explanation: "Unexpected payment changes and urgency warrant a report and independent verification through a known channel.",
        consequences: ["", "Urgency is not proof of legitimacy. Avoid the attachment and verify the request through an established company channel."]
      }
    ]
  },
  {
    id: "lost-access-card",
    title: "Lost Access Card",
    description: "Help an employee report a missing card and follow authorized access-control procedures.",
    location: "Reception Area · Lost Card Report",
    discovery: "Speak with Morgan, the employee at Reception.",
    reward: 35,
    learning: "Physical access control and incident reporting",
    steps: [
      {
        title: "Record the report",
        prompt: "Morgan reports that their work access card is missing. What is the best first action?",
        evidence: "The card was last seen earlier today; there is no confirmed misuse.",
        answers: ["Promptly report the missing card through the official security channel.", "Wait several days in case it turns up."],
        correct: 0,
        explanation: "Prompt reporting lets authorized staff assess the risk and take appropriate action.",
        consequences: ["", "Waiting leaves a missing credential unreported. Use the official reporting channel promptly."]
      },
      {
        title: "Restrict the missing credential",
        prompt: "Who should deactivate or replace the missing access card?",
        evidence: "Only designated facilities or security staff administer access credentials.",
        answers: ["Ask authorized security or facilities staff to deactivate it and issue a replacement.", "Borrow a coworker's card until the old card is found."],
        correct: 0,
        explanation: "Credential changes should be handled by authorized staff; never share or borrow another person's card.",
        consequences: ["", "Shared cards make access harder to attribute and violate individual credential controls."]
      },
      {
        title: "Handle the access record",
        prompt: "What should happen to relevant access records while the report is reviewed?",
        evidence: "There is no evidence that the card was used by anyone else.",
        answers: ["Preserve relevant records and provide them only to the authorized reviewer.", "Post the employee's name and card history in the office chat."],
        correct: 0,
        explanation: "Preserve relevant records and keep the review limited to people with an authorized need to know.",
        consequences: ["", "Publicly sharing access details breaches confidentiality and could unfairly implicate the employee."]
      }
    ]
  },
  {
    id: "password-awareness",
    title: "Password Awareness",
    description: "Help a colleague choose safer authentication practices for everyday work.",
    location: "IT Department · Password Awareness Desk",
    discovery: "Speak with Tariq, the password-awareness coach in the IT Department.",
    reward: 30,
    learning: "Authentication and account security",
    steps: [
      {
        title: "Avoid shared credentials",
        prompt: "A team suggests sharing one password for a common work account. What should you recommend?",
        evidence: "The organization provides individual accounts and approved access delegation.",
        answers: ["Use individual accounts and request access through the approved process.", "Share the password privately with only the team."],
        correct: 0,
        explanation: "Individual accounts preserve accountability; request role-appropriate access instead of sharing credentials.",
        consequences: ["", "Even private password sharing removes individual accountability. Use individual accounts and approved delegation."]
      },
      {
        title: "Respond to a reset message",
        prompt: "An unexpected email asks you to reset your password through an unfamiliar link. What is safest?",
        evidence: "The message was not requested and its sender address is unfamiliar.",
        answers: ["Use the known company sign-in page or contact IT through a trusted channel.", "Follow the email link because it says the account will be locked."],
        correct: 0,
        explanation: "Use a known address or trusted support route rather than an unexpected link.",
        consequences: ["", "Threats of account lockout can be used to pressure people. Verify through a trusted channel."]
      },
      {
        title: "Choose a password approach",
        prompt: "How should an employee manage unique passwords for approved services?",
        evidence: "An organization-approved password manager and multifactor authentication are available.",
        answers: ["Use unique, strong passwords stored in the approved password manager and enable MFA.", "Reuse one memorable password across services."],
        correct: 0,
        explanation: "Unique credentials reduce reuse risk; use approved password tools and multifactor authentication.",
        consequences: ["", "Reusing a password lets one exposed credential affect other services. Use unique credentials and MFA."]
      }
    ]
  },
  {
    id: "backup-verification",
    title: "Backup Verification",
    description: "Review the IT team's fictional backup-readiness checklist and arrange its verification steps.",
    location: "IT Department · Backup Verification Checklist",
    discovery: "Inspect the Backup Verification Checklist in the IT Department.",
    reward: 45,
    learning: "Contingency planning and data recovery",
    steps: [
      {
        title: "Arrange the recovery-readiness activities",
        mode: "sequence",
        prompt: "Arrange the activities in a sensible order before declaring the recovery check complete.",
        evidence: "The checklist concerns fictional company data and an approved recovery exercise.",
        actions: [
          { id: "confirm", label: "Confirm the scheduled backup completed and its scope is correct." },
          { id: "verify-copy", label: "Verify the protected backup copy and record its status." },
          { id: "restore-test", label: "Run an authorized test restore in the approved recovery environment." },
          { id: "document", label: "Document results and escalate any gaps through the recovery plan." }
        ],
        correctOrder: ["confirm", "verify-copy", "restore-test", "document"],
        explanation: "Confirm the backup, verify the protected copy, test recovery through an authorized exercise, then document and escalate findings.",
        incorrectExplanation: "The full sequence should verify completion and scope, confirm the protected copy, test restoration in an approved environment, and document or escalate gaps."
      }
    ]
  },
  {
    id: "confidentiality-reminder",
    title: "Confidentiality Reminder",
    description: "Help a colleague classify a document and share it only through approved channels with authorized people.",
    location: "Meeting Room · Confidentiality Conversation",
    discovery: "Speak with Sam, the employee in the Meeting Room.",
    reward: 40,
    learning: "Professional ethics and confidentiality",
    steps: [
      {
        title: "Check the document classification",
        prompt: "Sam is unsure how to handle a document marked CONFIDENTIAL. What should you recommend first?",
        evidence: "The document is a fictional internal planning file; its handling policy is available.",
        answers: ["Check the classification and follow the approved handling policy.", "Assume it can be shared because it is not marked SECRET."],
        correct: 0,
        explanation: "Follow the document's classification and the applicable approved handling policy.",
        consequences: ["", "A CONFIDENTIAL label still requires protection; do not infer that it is unrestricted."]
      },
      {
        title: "Choose an authorized recipient",
        prompt: "Who should receive the information, and how should it be shared?",
        evidence: "Only the assigned project team is approved to access the planning file.",
        answers: [
          "Share only with authorized project members who need it, through an approved company channel.",
          "Send it to a personal email account so it is easier to access."
        ],
        correct: 0,
        explanation: "Limit disclosure to authorized people with a work need and use approved company channels.",
        consequences: [
          "",
          "Personal email bypasses company controls and expands exposure. Use an approved channel and need-to-know access."
        ]
      }
    ]
  }
];

class SideQuestSystem {
  constructor(savedState = {}, quests, onChange = () => {}) {
    this.quests = quests;
    this.onChange = onChange;
    const savedQuests = savedState && savedState.quests &&
      typeof savedState.quests === "object" && !Array.isArray(savedState.quests)
      ? savedState.quests : {};
    this.progress = {};

    for (const quest of SIDE_QUEST_DATA) {
      const saved = savedQuests[quest.id] || {};
      const stepIndex = Number.isInteger(saved.stepIndex)
        ? Math.max(0, Math.min(quest.steps.length, saved.stepIndex)) : 0;
      const discovered = saved.discovered === true ||
        this.quests.hasSideQuestReward(quest.id);
      const rewardClaimed = this.quests.hasSideQuestReward(quest.id);
      let status = ["available", "active", "completed"].includes(saved.status)
        ? saved.status : discovered ? "available" : "undiscovered";
      let normalizedStepIndex = stepIndex;

      if (rewardClaimed) {
        status = "completed";
        normalizedStepIndex = quest.steps.length;
      } else {
        if (status === "completed" || stepIndex === quest.steps.length) {
          status = discovered ? "active" : "undiscovered";
          normalizedStepIndex = Math.max(0, quest.steps.length - 1);
        }
        if (!discovered) {
          status = "undiscovered";
          normalizedStepIndex = 0;
        } else if (status === "undiscovered" ||
            (status === "available" && normalizedStepIndex > 0)) {
          status = normalizedStepIndex > 0 ? "active" : "available";
        }
      }
      this.progress[quest.id] = {
        discovered,
        status,
        stepIndex: normalizedStepIndex,
        currentStepInspected: status !== "completed" && saved.currentStepInspected === true
      };
    }
  }

  getStatus(questId) {
    return this.progress[questId] ? this.progress[questId].status : "undiscovered";
  }

  getProgress(questId) {
    return this.progress[questId] || null;
  }

  getPercent(questId) {
    const quest = SIDE_QUEST_DATA.find(item => item.id === questId);
    const progress = this.progress[questId];
    if (!quest || !progress) return 0;
    return Math.round(progress.stepIndex / quest.steps.length * 100);
  }

  discover(questId) {
    const quest = SIDE_QUEST_DATA.find(item => item.id === questId);
    const progress = this.progress[questId];
    if (!quest || !progress || progress.status === "completed") return false;
    if (!progress.discovered) {
      progress.discovered = true;
      progress.status = "available";
      this.onChange({ type: "discovered", quest });
    }
    return true;
  }

  start(questId) {
    const quest = SIDE_QUEST_DATA.find(item => item.id === questId);
    const progress = this.progress[questId];
    if (!quest || !progress || !progress.discovered || progress.status === "completed") return false;
    if (progress.status !== "active") {
      progress.status = "active";
      progress.currentStepInspected = false;
      this.onChange({ type: "started", quest });
    }
    return true;
  }

  inspect(questId, objectId) {
    const quest = SIDE_QUEST_DATA.find(item => item.id === questId);
    const progress = this.progress[questId];
    const step = quest && progress && quest.steps[progress.stepIndex];
    if (!step || progress.status !== "active" ||
        step.interactionObjectId !== objectId || progress.currentStepInspected) return false;
    progress.currentStepInspected = true;
    this.onChange({ type: "step-inspected", quest, step });
    return true;
  }

  abandon(questId) {
    const quest = SIDE_QUEST_DATA.find(item => item.id === questId);
    const progress = this.progress[questId];
    if (!quest || !progress || progress.status !== "active") return false;
    progress.status = "available";
    progress.stepIndex = 0;
    progress.currentStepInspected = false;
    this.onChange({ type: "abandoned", quest });
    return true;
  }

  answer(questId, answer) {
    const quest = SIDE_QUEST_DATA.find(item => item.id === questId);
    const progress = this.progress[questId];
    if (!quest || !progress || progress.status !== "active") return null;
    const step = quest.steps[progress.stepIndex];
    if (!step) return null;
    if (step.interactionObjectId && !progress.currentStepInspected) return null;

    let isCorrect = false;
    if (step.mode === "sequence") {
      if (!Array.isArray(answer) || answer.length !== step.correctOrder.length ||
          answer.some(id => !step.actions.some(action => action.id === id))) return null;
      isCorrect = answer.length === step.correctOrder.length &&
        answer.every((id, index) => id === step.correctOrder[index]);
    } else {
      if (!Number.isInteger(answer) || answer < 0 || answer >= step.answers.length) return null;
      isCorrect = answer === step.correct;
    }

    if (!isCorrect) {
      return {
        isCorrect: false,
        explanation: step.consequences ? step.consequences[answer] : step.incorrectExplanation,
        completed: false,
        reward: 0
      };
    }

    progress.stepIndex += 1;
    progress.currentStepInspected = false;
    const completed = progress.stepIndex === quest.steps.length;
    let reward = 0;
    if (completed) {
      progress.status = "completed";
      if (this.quests.awardSideQuestReward(questId)) reward = quest.reward;
    }
    this.onChange({
      type: completed ? "completed" : "progress",
      quest,
      progress: this.getPercent(questId),
      reward
    });
    return {
      isCorrect: true,
      explanation: step.explanation,
      completed,
      reward
    };
  }

  saveState() {
    const quests = {};
    for (const quest of SIDE_QUEST_DATA) {
      const progress = this.progress[quest.id];
      quests[quest.id] = {
        discovered: progress.discovered,
        status: progress.status,
        stepIndex: progress.stepIndex,
        currentStepInspected: progress.currentStepInspected
      };
    }
    return { quests };
  }
}

class SideQuestUI {
  constructor(system, { isInGame = () => false, onChange = () => {} } = {}) {
    this.system = system;
    this.isInGame = isInGame;
    this.onChange = onChange;
    this.panel = document.getElementById("side-quests-panel");
    this.list = document.getElementById("side-quest-list");
    this.detail = document.getElementById("side-quest-detail");
    this.summary = document.getElementById("side-quest-summary");
    this.tabs = document.getElementById("side-quest-tabs");
    this.selectedQuestId = SIDE_QUEST_DATA[0].id;
    this.filter = "all";
    this.feedback = null;
    this.sequenceOrder = [];
    document.getElementById("side-quests-close-button")
      .addEventListener("click", () => this.close());
    this.panel.addEventListener("pointerdown", event => {
      if (event.target === this.panel) this.close();
    });
    this.render();
  }

  setSystem(system) {
    this.system = system;
    this.feedback = null;
    this.sequenceOrder = [];
    this.render();
  }

  get isOpen() {
    return !this.panel.classList.contains("hidden");
  }

  open(questId = null) {
    if (questId && this.system.getProgress(questId)) {
      this.selectedQuestId = questId;
      this.filter = "all";
    }
    this.feedback = null;
    this.sequenceOrder = [];
    this.render();
    this.panel.classList.remove("hidden");
  }

  close() {
    this.panel.classList.add("hidden");
  }

  render() {
    this.renderSummary();
    this.renderTabs();
    const visible = this.visibleQuests();
    if (!visible.some(quest => quest.id === this.selectedQuestId)) {
      this.selectedQuestId = visible.length ? visible[0].id : null;
    }
    this.renderList();
    this.renderDetail();
  }

  renderSummary() {
    const available = SIDE_QUEST_DATA.filter(item =>
      this.system.getStatus(item.id) === "available").length;
    const active = SIDE_QUEST_DATA.filter(item =>
      this.system.getStatus(item.id) === "active").length;
    const completed = SIDE_QUEST_DATA.filter(item =>
      this.system.getStatus(item.id) === "completed").length;
    const earned = SIDE_QUEST_DATA.reduce((sum, item) =>
      sum + (this.system.getStatus(item.id) === "completed" ? item.reward : 0), 0);
    this.summary.textContent =
      "AVAILABLE " + available + " · ACTIVE " + active + " · COMPLETED " +
      completed + " · SIDE-QUEST REWARDS " + earned + " / 220 SP";
  }

  renderTabs() {
    const definitions = [
      ["all", "ALL"],
      ["available", "AVAILABLE"],
      ["active", "ACTIVE"],
      ["completed", "COMPLETED"]
    ];
    this.tabs.replaceChildren();
    for (const [id, label] of definitions) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "side-quest-tab" + (this.filter === id ? " active" : "");
      button.setAttribute("aria-pressed", String(this.filter === id));
      button.textContent = label;
      button.addEventListener("click", () => {
        this.filter = id;
        this.render();
      });
      this.tabs.appendChild(button);
    }
  }

  visibleQuests() {
    return SIDE_QUEST_DATA.filter(quest => {
      const status = this.system.getStatus(quest.id);
      return this.filter === "all" || status === this.filter;
    });
  }

  renderList() {
    this.list.replaceChildren();
    const quests = this.visibleQuests();
    if (!quests.length) {
      const empty = document.createElement("p");
      empty.textContent = "No quests in this section yet.";
      this.list.appendChild(empty);
      return;
    }
    for (const quest of quests) {
      const progress = this.system.getProgress(quest.id);
      const button = document.createElement("button");
      button.type = "button";
      button.className = "side-quest-entry" +
        (this.selectedQuestId === quest.id ? " selected" : "");
      button.setAttribute("aria-pressed", String(this.selectedQuestId === quest.id));
      const title = document.createElement("strong");
      title.textContent = quest.title;
      const status = document.createElement("span");
      status.textContent = progress.status.toUpperCase();
      const reward = document.createElement("span");
      reward.textContent = quest.reward + " SP";
      button.append(title, status, reward);
      button.addEventListener("click", () => {
        this.selectedQuestId = quest.id;
        this.feedback = null;
        this.sequenceOrder = [];
        this.render();
      });
      this.list.appendChild(button);
    }
  }

  addText(parent, tag, className, value) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    element.textContent = value;
    parent.appendChild(element);
    return element;
  }

  makeButton(parent, label, className, handler, disabled = false) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = className || "side-quest-action";
    button.textContent = label;
    button.disabled = disabled;
    button.addEventListener("click", handler);
    parent.appendChild(button);
    return button;
  }

  renderDetail() {
    this.detail.replaceChildren();
    const quest = SIDE_QUEST_DATA.find(item => item.id === this.selectedQuestId);
    if (!quest) {
      this.addText(this.detail, "p", "", "No quests in this section yet.");
      return;
    }
    const progress = this.system.getProgress(quest.id);
    const inGame = this.isInGame();
    this.addText(this.detail, "h3", "", quest.title);
    this.addText(this.detail, "p", "side-quest-description", quest.description);
    this.addText(this.detail, "p", "side-quest-location", "LOCATION · " + quest.location);
    this.addText(this.detail, "p", "side-quest-reward", "REWARD · " + quest.reward + " SECURITY POINTS");
    this.addText(this.detail, "p", "side-quest-status", "STATUS · " + progress.status.toUpperCase());

    const percent = this.system.getPercent(quest.id);
    const progressLabel = document.createElement("label");
    progressLabel.className = "side-quest-progress";
    progressLabel.textContent = "COMPLETION · " + percent + "%";
    const progressBar = document.createElement("progress");
    progressBar.max = 100;
    progressBar.value = percent;
    progressBar.setAttribute("aria-label", quest.title + " completion");
    progressLabel.appendChild(progressBar);
    this.detail.appendChild(progressLabel);

    const objectives = document.createElement("ol");
    objectives.className = "side-quest-objectives";
    quest.steps.forEach((step, index) => {
      const item = document.createElement("li");
      const isComplete = index < progress.stepIndex;
      item.className = isComplete ? "done" : "";
      item.textContent = (isComplete ? "✓ " : "• ") + step.title;
      objectives.appendChild(item);
    });
    this.detail.appendChild(objectives);

    if (progress.status === "undiscovered") {
      this.addText(this.detail, "p", "side-quest-discovery",
        "DISCOVER THIS QUEST · " + quest.discovery);
      return;
    }
    if (progress.status === "available") {
      this.makeButton(this.detail, "START QUEST", "side-quest-action",
        () => {
          if (!inGame) return;
          this.system.start(quest.id);
          this.feedback = null;
          this.sequenceOrder = [];
          this.render();
        }, !inGame);
      if (!inGame) this.addText(this.detail, "p", "side-quest-hint",
        "Enter the office to start this quest.");
      return;
    }
    if (progress.status === "completed") {
      this.addText(this.detail, "p", "side-quest-complete",
        "QUEST COMPLETE · +" + quest.reward + " SECURITY POINTS");
      this.addText(this.detail, "p", "side-quest-learning", quest.learning);
      return;
    }

    this.makeButton(this.detail, "ABANDON QUEST", "side-quest-action secondary",
      () => {
        this.system.abandon(quest.id);
        this.feedback = null;
        this.sequenceOrder = [];
        this.render();
      });
    if (!inGame) {
      this.addText(this.detail, "p", "side-quest-hint",
        "Continue this quest after returning to the office.");
      return;
    }
    this.renderCurrentStep(quest, progress);
  }

  renderFeedback(result) {
    const box = document.createElement("div");
    box.className = "side-quest-feedback " + (result.isCorrect ? "success" : "error");
    this.addText(box, "strong", "", result.isCorrect ? "CORRECT DECISION!" : "INCORRECT DECISION!");
    this.addText(box, "p", "", result.isCorrect
      ? "Explanation: " + result.explanation
      : "0 Security Points · Explanation: " + result.explanation);
    if (!result.isCorrect) this.addText(box, "p", "", "Try again.");
    this.detail.appendChild(box);
  }

  renderCurrentStep(quest, progress) {
    if (this.feedback && this.feedback.isCorrect) {
      this.renderFeedback(this.feedback);
      if (this.feedback.completed) {
        this.addText(this.detail, "p", "side-quest-complete",
          "QUEST COMPLETE · +" + this.feedback.reward + " SECURITY POINTS");
        this.addText(this.detail, "p", "side-quest-learning", quest.learning);
      } else {
        this.makeButton(this.detail, "CONTINUE", "side-quest-action", () => {
          this.feedback = null;
          this.sequenceOrder = [];
          this.render();
        });
      }
      return;
    }

    const step = quest.steps[progress.stepIndex];
    if (!step) return;
    if (step.interactionObjectId && !progress.currentStepInspected) {
      this.addText(this.detail, "p", "side-quest-discovery",
        "OBJECTIVE · " + step.interactionLabel);
      this.addText(this.detail, "p", "side-quest-hint",
        "Inspect the marked location in the office to reveal this checklist item.");
      return;
    }
    this.addText(this.detail, "h4", "", step.title);
    this.addText(this.detail, "p", "side-quest-prompt", step.prompt);
    if (step.evidence) {
      this.addText(this.detail, "p", "side-quest-evidence", "RECORD · " + step.evidence);
    }
    if (this.feedback && !this.feedback.isCorrect) this.renderFeedback(this.feedback);
    if (step.mode === "sequence") {
      this.renderSequence(step);
      return;
    }
    const answers = document.createElement("div");
    answers.className = "side-quest-answers";
    step.answers.forEach((answer, index) => {
      this.makeButton(answers, answer, "side-quest-answer",
        () => {
          this.feedback = this.system.answer(quest.id, index);
          if (this.feedback) {
            if (!this.feedback.isCorrect) {
              this.onChange({ type: "incorrect-answer", quest });
            }
            this.render();
          }
        }, !this.isInGame());
    });
    this.detail.appendChild(answers);
  }

  renderSequence(step) {
    const chosen = document.createElement("ol");
    chosen.className = "side-quest-sequence";
    this.sequenceOrder.forEach((id, index) => {
      const action = step.actions.find(item => item.id === id);
      this.addText(chosen, "li", "", (index + 1) + ". " + action.label);
    });
    this.detail.appendChild(chosen);
    const choices = document.createElement("div");
    choices.className = "side-quest-answers";
    step.actions.forEach(action => {
      const selected = this.sequenceOrder.includes(action.id);
      this.makeButton(choices, (selected ? "✓ " : "") + action.label,
        "side-quest-answer" + (selected ? " selected" : ""),
        () => {
          if (selected) this.sequenceOrder = this.sequenceOrder.filter(id => id !== action.id);
          else this.sequenceOrder.push(action.id);
          this.render();
        }, !this.isInGame() || selected);
    });
    this.detail.appendChild(choices);
    this.makeButton(this.detail, "UNDO LAST", "side-quest-action secondary",
      () => {
        this.sequenceOrder.pop();
        this.render();
      }, this.sequenceOrder.length === 0);
    this.makeButton(this.detail, "CHECK ORDER", "side-quest-action",
      () => {
        if (this.sequenceOrder.length !== step.correctOrder.length) {
          this.feedback = {
            isCorrect: false,
            explanation: "Choose each activity once before checking the sequence."
          };
          this.render();
          return;
        }
        this.feedback = this.system.answer(this.selectedQuestId, this.sequenceOrder);
        this.sequenceOrder = [];
        if (this.feedback) {
          if (!this.feedback.isCorrect) {
            this.onChange({
              type: "incorrect-answer",
              quest: SIDE_QUEST_DATA.find(item => item.id === this.selectedQuestId)
            });
          }
        }
        this.render();
      }, !this.isInGame() || this.sequenceOrder.length !== step.correctOrder.length);
  }
}
