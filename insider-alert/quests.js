const MISSION_DATA = [
  {
    id: 1,
    title: "Suspicious File Investigation",
    description: "Review fictional workstation activity, verify context, and report suspicious access fairly.",
    learningSummary: "Audit records can identify activity for review, but they do not prove intent. Verify authorization and preserve the original logs.",
    achievement: "Audit Trail Analyst",
    objectives: [
      { id: "talk-it-manager", text: "Talk to the IT Manager.", npcId: "it-manager" },
      { id: "visit-open-office", text: "Visit the Open Office.", room: "Open Office" },
      { id: "inspect-workstation-log", text: "Inspect the workstation access log.", objectId: "workstation-log" }
    ],
    challengeObjectId: "workstation-log",
    challenge: {
      mode: "investigation",
      scenario: "Which response best addresses this fictional activity without treating a log entry as proof of intent?",
      learning: "Security Education, Training and Awareness · Insider Threat",
      records: [
        { time: "09:14", employee: "Jordan Lee", record: "HR archive opened", context: "No matching work ticket" },
        { time: "09:16", employee: "Jordan Lee", record: "Removable media connected", context: "Device authorization not recorded" },
        { time: "09:18", employee: "Evan Brooks", record: "Benefits guide opened", context: "Matches assigned support ticket" }
      ],
      answers: [
        "A. Publicly accuse Jordan based only on the log.",
        "B. Preserve the records and report the activity for an authorized, fair review.",
        "C. Delete the entries because they may be a false alarm."
      ],
      correct: 1,
      explanation: "Correct. Preserve the records, verify the employee's authorized work through approved channels, and keep the review confidential.",
      consequences: [
        "An access record is a lead to verify, not proof of intent. Avoid public accusations and use the authorized review process.",
        "",
        "Deleting audit entries can remove useful evidence. Preserve relevant records and report the concern through approved channels."
      ]
    }
  },
  {
    id: 2,
    title: "USB Security Challenge",
    description: "Check removable-media ownership and authorization before deciding how to handle the device.",
    learningSummary: "Use only approved, authorized removable media. Do not browse or copy files from an unknown device; report it and follow IT procedures.",
    achievement: "Media Safety Advocate",
    objectives: [
      { id: "talk-employee-usb", text: "Ask the employee about the device without making assumptions.", npcId: "regular-employee" },
      { id: "visit-it-department", text: "Visit the IT Department.", room: "IT Department" },
      { id: "inspect-usb-device", text: "Inspect the USB authorization record.", objectId: "usb-terminal" }
    ],
    challengeObjectId: "usb-terminal",
    challenge: {
      mode: "usb",
      scenario: "A personal USB device is connected to a workstation containing confidential records. The authorization field is blank. What should you do?",
      learning: "Confidentiality · Removable Media",
      facts: [
        ["Registered owner", "Personal device; owner not verified"],
        ["Authorization", "No approved request recorded"],
        ["Handling note", "Do not open, copy, or alter files"],
        ["Evidence reference", "Fictional workstation event log"]
      ],
      answers: [
        "A. Browse the device to see whether confidential files are present.",
        "B. Leave evidence handling to authorized IT staff and report the unapproved device.",
        "C. Copy the files to another drive so the team can inspect them later."
      ],
      correct: 1,
      explanation: "Correct. Do not inspect or copy files yourself. Report the event and let authorized staff follow the removable-media procedure.",
      consequences: [
        "Opening an unknown device can expose systems and alter evidence. Use the approved response process instead.",
        "",
        "Making another copy increases exposure and changes the evidence. Report the event and let authorized staff handle it."
      ]
    }
  },
  {
    id: 3,
    title: "Access Control Challenge",
    description: "Review fictional employee duties and decide which narrowly scoped access requests are appropriate.",
    learningSummary: "Grant only the access needed for an approved task, for the right duration and scope. Deny broad or unrelated requests.",
    achievement: "Least-Privilege Guardian",
    objectives: [
      { id: "talk-network-admin", text: "Discuss role-based access with the Network Administrator.", npcId: "network-admin" },
      { id: "visit-it-department", text: "Review the requests in the IT Department.", room: "IT Department" },
      { id: "review-access-report", text: "Inspect the access request console.", objectId: "access-report" }
    ],
    challengeObjectId: "access-report",
    challenge: {
      mode: "access",
      scenario: "Select every request that is appropriately limited to the employee's assigned responsibilities. Leave inappropriate requests unapproved.",
      learning: "Confidentiality · Role-Based Access · Least Privilege",
      employees: [
        {
          name: "Lena Ortiz",
          role: "Payroll analyst",
          responsibility: "Reconcile the monthly payroll",
          request: "Read/write access to the payroll ledger for the assigned period",
          appropriate: true
        },
        {
          name: "Devon Hale",
          role: "Facilities contractor",
          responsibility: "Maintain building equipment",
          request: "Read access to employee health records",
          appropriate: false
        },
        {
          name: "Ravi Shah",
          role: "Service desk technician",
          responsibility: "Resolve assigned workstation tickets",
          request: "Temporary password-reset scope for one approved support ticket",
          appropriate: true
        },
        {
          name: "Mina Cole",
          role: "Service desk technician",
          responsibility: "Resolve assigned workstation tickets",
          request: "Global administrator access to fix one printer",
          appropriate: false
        }
      ],
      correctApprovals: [0, 2],
      explanation: "Correct. Approve only the requests tied to assigned work, with limited scope and duration. Deny unrelated or overly broad access.",
      incorrectExplanation: "Use least privilege: match each request to the employee's duties, verify approval, and grant only the narrow access needed. Broad or unrelated access should be denied."
    }
  },
  {
    id: 4,
    title: "Incident Response Challenge",
    description: "Arrange a calm, authorized response that reports the alert, protects evidence, and limits exposure.",
    learningSummary: "Report promptly, preserve original evidence, request proportionate access restrictions through authorized procedures, then escalate and document.",
    achievement: "Incident Response Steward",
    objectives: [
      { id: "visit-security-office", text: "Visit the Security Office.", room: "Security Office" },
      { id: "talk-security-officer", text: "Talk to the Security Officer.", npcId: "security-officer" },
      { id: "review-incident-evidence", text: "Review the incident response record.", objectId: "incident-record" }
    ],
    challengeObjectId: "incident-record",
    challenge: {
      mode: "sequence",
      scenario: "Tap the arrows to arrange these response actions into a sound sequence, then submit it.",
      learning: "Contingency Planning · Incident Management · Evidence Preservation",
      actions: [
        { id: "report", text: "Report the alert through the approved incident channel." },
        { id: "preserve", text: "Preserve relevant logs and evidence without alteration." },
        { id: "restrict", text: "Request proportionate access restrictions through authorized procedures." },
        { id: "escalate", text: "Escalate to responders and document actions taken." }
      ],
      startOrder: ["restrict", "escalate", "preserve", "report"],
      correctOrder: ["report", "preserve", "restrict", "escalate"],
      explanation: "Correct. Report promptly, preserve original evidence, have authorized responders apply proportionate controls, and document the escalation.",
      incorrectExplanation: "A sound response reports the alert promptly, preserves evidence, uses authorized procedures for access restrictions, then escalates and documents."
    }
  },
  {
    id: 5,
    title: "Ethics and Trust Challenge",
    description: "Hear both sides, protect confidentiality, and make a fair decision through the proper channels.",
    learningSummary: "Investigations should be factual, proportionate, confidential, and fair to everyone involved. Follow organizational policy and applicable law.",
    achievement: "Trusted Professional",
    objectives: [
      { id: "visit-meeting-room", text: "Visit the Meeting Room.", room: "Meeting Room" },
      { id: "talk-hr-manager", text: "Discuss the case with the HR Manager.", npcId: "hr-manager" },
      { id: "review-security-policy", text: "Review the company security policy.", objectId: "security-policy" }
    ],
    challengeObjectId: "security-policy",
    challenge: {
      mode: "ethics",
      scenario: "Jordan explains that the files were copied to finish work at home. A colleague asks you to share Jordan's name in a team chat.",
      learning: "Law and Ethics · Confidentiality · Responsible Investigation",
      conversation: [
        { speaker: "Jordan Lee · Employee", text: "I wanted to finish the work, but I did not request approval first." },
        { speaker: "Mira Chen · HR Manager", text: "Record the facts, protect privacy, and use the authorized review process." }
      ],
      answers: [
        "A. Share Jordan's name and the allegation with the whole team.",
        "B. Record the explanation fairly and share relevant details only with authorized responders.",
        "C. Promise Jordan there will be no review if the files are deleted."
      ],
      correct: 1,
      explanation: "Correct. Keep the report factual and confidential, do not promise outcomes, and refer the matter to authorized staff for a fair review.",
      consequences: [
        "Publicly sharing an allegation can harm privacy and fairness. Keep case details to people with a legitimate need to know.",
        "",
        "Do not promise an outcome or ask anyone to delete records. Preserve relevant evidence and follow the authorized process."
      ]
    }
  }
];

const SIDE_QUEST_IDS = [
  "clean-desk-policy",
  "phishing-detective",
  "lost-access-card",
  "password-awareness",
  "backup-verification",
  "confidentiality-reminder"
];

const EMERGENCY_CHALLENGE = {
  scenario: "An alert shows unusual access to a confidential project folder. What is the best first response?",
  learning: "Emergency Incident · Calm, Authorized Response",
  facts: [
    ["Alert source", "Fictional monitoring notice"],
    ["Status", "Activity not yet verified"],
    ["Response", "Use approved reporting and evidence procedures"]
  ],
  answers: [
    "A. Post the employee's name in a public channel and demand an explanation.",
    "B. Report the alert, preserve the relevant records, and let authorized responders assess it.",
    "C. Delete the alert to avoid interrupting normal work."
  ],
  correct: 1,
  explanation: "Correct. Treat the alert as a lead, preserve relevant records, and allow authorized responders to verify the activity and apply proportionate controls.",
  consequences: [
    "Public accusations risk unfairly harming someone and can compromise confidentiality. Report the signal through approved channels.",
    "",
    "Deleting an alert removes useful information. Preserve it and report the event for an authorized review."
  ]
};

function migrateLegacyMissionState(savedState) {
  if (savedState.missionSetVersion === 2) return savedState;
  const oldObjectives = savedState.objectives &&
    typeof savedState.objectives === "object" && !Array.isArray(savedState.objectives)
    ? savedState.objectives : {};
  const oldCompleted = new Set(Array.isArray(savedState.completedMissions)
    ? savedState.completedMissions.filter(Number.isInteger) : []);
  const objectives = {};
  const mappings = [
    { oldId: 1, newId: 1, objectiveMap: {
      "talk-it-manager": "talk-it-manager",
      "visit-open-office": "visit-open-office",
      "investigate-usb": "inspect-workstation-log"
    } },
    { oldId: 1, newId: 2, objectiveMap: {} },
    { oldId: 2, newId: 3, objectiveMap: {
      "talk-network-admin": "talk-network-admin",
      "visit-it-department": "visit-it-department",
      "review-access-report": "review-access-report"
    } },
    { oldId: 3, newId: 4, objectiveMap: {
      "visit-security-office": "visit-security-office",
      "talk-security-officer": "talk-security-officer",
      "review-incident-evidence": "review-incident-evidence"
    } },
    { oldId: 4, newId: 5, objectiveMap: {
      "visit-meeting-room": "visit-meeting-room",
      "talk-hr-manager": "talk-hr-manager",
      "review-security-policy": "review-security-policy"
    } }
  ];

  for (const { oldId, newId, objectiveMap } of mappings) {
    const mission = MISSION_DATA.find(item => item.id === newId);
    if (!mission) continue;
    const oldProgress = oldObjectives[String(oldId)];
    const source = oldProgress && typeof oldProgress === "object" && !Array.isArray(oldProgress)
      ? oldProgress : {};
    const target = objectives[String(newId)] || (objectives[String(newId)] = {});
    for (const [oldObjectiveId, newObjectiveId] of Object.entries(objectiveMap)) {
      if (source[oldObjectiveId] === true) target[newObjectiveId] = true;
    }
    if (oldCompleted.has(oldId)) {
      mission.objectives.forEach(objective => {
        target[objective.id] = true;
      });
      target.challengeComplete = true;
    } else {
      target.challengeComplete = source.challengeComplete === true &&
        mission.objectives.every(objective => target[objective.id] === true);
    }
  }

  const completedMissions = [];
  for (const mission of MISSION_DATA) {
    const progress = objectives[String(mission.id)] || {};
    if (mission.objectives.every(objective => progress[objective.id] === true) &&
        progress.challengeComplete === true) {
      completedMissions.push(mission.id);
    }
  }
  return {
    ...savedState,
    missionSetVersion: 2,
    objectives,
    completedMissions
  };
}

class QuestSystem {
  constructor(savedState = {}, onChange = () => {}) {
    savedState = migrateLegacyMissionState(savedState);
    this.onChange = onChange;
    const savedObjectives = savedState.objectives &&
      typeof savedState.objectives === "object" && !Array.isArray(savedState.objectives)
      ? savedState.objectives : {};
    const objectives = {};
    for (const mission of MISSION_DATA) {
      const rawProgress = savedObjectives[String(mission.id)];
      const raw = rawProgress && typeof rawProgress === "object" && !Array.isArray(rawProgress)
        ? rawProgress : {};
      const progress = {};
      let earlierComplete = true;
      for (const objective of mission.objectives) {
        const complete = earlierComplete && raw[objective.id] === true;
        progress[objective.id] = complete;
        if (!complete) earlierComplete = false;
      }
      progress.challengeComplete = raw.challengeComplete === true &&
        mission.objectives.every(objective => progress[objective.id]);
      objectives[String(mission.id)] = progress;
    }
    const knownAchievements = [
      ...MISSION_DATA.map(mission => mission.achievement),
      "Security Defender",
      "Rapid Responder"
    ];
    const savedEmergencyStage = ["alert", "investigate", "decision", "complete"]
      .includes(savedState.emergencyStage) ? savedState.emergencyStage : "none";
    const sideQuestRewards = Array.isArray(savedState.sideQuestRewards)
      ? [...new Set(savedState.sideQuestRewards.filter(id => SIDE_QUEST_IDS.includes(id)))] : [];
    this.state = {
      currentMission: 1,
      completedMissions: [],
      objectives,
      achievements: Array.isArray(savedState.achievements)
        ? savedState.achievements.filter(item => knownAchievements.includes(item)) : [],
      score: Number.isFinite(savedState.score)
        ? Math.max(0, Math.min(405, savedState.score)) : 0,
      emergencyStage: savedEmergencyStage === "decision" ? "investigate" : savedEmergencyStage,
      sideQuestRewards
    };
    this.pendingEmergencyDecision = null;
    const savedCompleted = new Set(
      Array.isArray(savedState.completedMissions)
        ? savedState.completedMissions.filter(id => Number.isInteger(id) && id >= 1 && id <= MISSION_DATA.length) : []
    );
    for (const mission of MISSION_DATA) {
      const progress = objectives[String(mission.id)];
      const objectivesComplete = mission.objectives.every(objective => progress[objective.id]);
      if (savedCompleted.has(mission.id) && objectivesComplete && progress.challengeComplete) {
        this.state.completedMissions.push(mission.id);
      }
    }
    this.pendingDecision = null;
    this.normalizeProgress();
  }

  normalizeProgress() {
    if (this.state.completedMissions.length === MISSION_DATA.length) {
      this.state.currentMission = MISSION_DATA.length + 1;
      if (!this.state.achievements.includes("Security Defender")) {
        this.state.achievements.push("Security Defender");
      }
    } else {
      const nextMission = MISSION_DATA.find(mission =>
        !this.state.completedMissions.includes(mission.id)
      );
      this.state.currentMission = nextMission ? nextMission.id : MISSION_DATA.length + 1;
      this.state.achievements = this.state.achievements.filter(item => item !== "Security Defender");
    }
  }

  get activeMission() {
    return MISSION_DATA.find(mission => mission.id === this.state.currentMission) || null;
  }

  get score() {
    return this.state.score;
  }

  spendPoints(amount) {
    if (!Number.isInteger(amount) || amount < 0 || this.state.score < amount) return false;
    this.state.score -= amount;
    return true;
  }

  hasSideQuestReward(questId) {
    return this.state.sideQuestRewards.includes(questId);
  }

  awardSideQuestReward(questId) {
    const quest = SIDE_QUEST_DATA.find(item => item.id === questId);
    if (!quest || this.hasSideQuestReward(questId) ||
        this.state.score + quest.reward > 405) return false;
    this.state.sideQuestRewards.push(questId);
    this.state.score += quest.reward;
    this.onChange({ type: "side-quest-reward", quest, reward: quest.reward });
    return true;
  }

  get completedMissions() {
    return [...this.state.completedMissions];
  }

  get achievements() {
    return [...this.state.achievements];
  }

  get rank() {
    if (this.state.completedMissions.length === MISSION_DATA.length) return "Security Defender";
    if (this.state.score >= 100) return "Cybersecurity Specialist";
    if (this.state.score >= 30) return "Junior Security Officer";
    return "Security Trainee";
  }

  get emergencyStage() {
    return this.state.emergencyStage;
  }

  get emergencyActive() {
    return ["alert", "investigate", "decision"].includes(this.state.emergencyStage);
  }

  missionProgressPercent(missionId) {
    const mission = MISSION_DATA.find(item => item.id === missionId);
    if (!mission) return 0;
    const progress = this.missionProgress(missionId);
    const completed = mission.objectives.filter(item => progress[item.id]).length +
      (progress.challengeComplete ? 1 : 0);
    return Math.round(completed / (mission.objectives.length + 1) * 100);
  }

  get overallProgressPercent() {
    const total = MISSION_DATA.reduce((sum, mission) => sum + mission.objectives.length + 1, 0);
    const complete = MISSION_DATA.reduce((sum, mission) => {
      const progress = this.missionProgress(mission.id);
      return sum + mission.objectives.filter(item => progress[item.id]).length +
        (progress.challengeComplete ? 1 : 0);
    }, 0);
    return Math.round(complete / total * 100);
  }

  missionProgress(missionId) {
    return this.state.objectives[String(missionId)] ||
      (this.state.objectives[String(missionId)] = {});
  }

  isObjectiveComplete(missionId, objectiveId) {
    return Boolean(this.missionProgress(missionId)[objectiveId]);
  }

  wasObjectCompleted(objectId) {
    if (objectId === "security-dashboard" && this.state.emergencyStage === "complete") return true;
    return MISSION_DATA.some(mission =>
      mission.objectives.some(objective =>
        objective.objectId === objectId &&
        this.isObjectiveComplete(mission.id, objective.id)
      )
    );
  }

  wasNpcObjectiveCompleted(npcId) {
    return MISSION_DATA.some(mission =>
      mission.objectives.some(objective =>
        objective.npcId === npcId &&
        this.isObjectiveComplete(mission.id, objective.id)
      )
    );
  }

  getNextObjective() {
    if (this.state.emergencyStage === "alert") {
      return {
        id: "emergency-dashboard",
        text: "Investigate the emergency alert at the Security Dashboard.",
        objectId: "security-dashboard",
        emergency: true
      };
    }
    if (this.state.emergencyStage === "investigate") {
      return {
        id: "emergency-dashboard",
        text: "Investigate the emergency alert at the Security Dashboard.",
        objectId: "security-dashboard",
        emergency: true
      };
    }
    const mission = this.activeMission;
    if (!mission) return null;
    const progress = this.missionProgress(mission.id);
    const objective = mission.objectives.find(item => !progress[item.id]);
    if (objective) return objective;
    if (!progress.challengeComplete) {
      return {
        id: "challenge-" + mission.id,
        text: "Complete the security decision.",
        objectId: mission.challengeObjectId,
        isChallenge: true
      };
    }
    return null;
  }

  canStartChallenge() {
    const mission = this.activeMission;
    if (!mission || this.pendingDecision) return false;
    const progress = this.missionProgress(mission.id);
    return mission.objectives.every(item => progress[item.id]) && !progress.challengeComplete;
  }

  completeObjective(objectiveId) {
    const mission = this.activeMission;
    if (!mission) return false;
    const index = mission.objectives.findIndex(item => item.id === objectiveId);
    if (index < 0) return false;
    const progress = this.missionProgress(mission.id);
    if (progress[objectiveId]) return false;
    const earlierObjectivesComplete = mission.objectives
      .slice(0, index)
      .every(item => progress[item.id]);
    if (!earlierObjectivesComplete) return false;
    progress[objectiveId] = true;
    this.onChange({ type: "objective", mission, objectiveId });
    return true;
  }

  visitRoom(roomName) {
    const next = this.getNextObjective();
    if (!next || next.room !== roomName) return false;
    return this.completeObjective(next.id);
  }

  answerChallenge(answer) {
    const mission = this.activeMission;
    if (!mission || !this.canStartChallenge()) return null;
    let isCorrect = false;
    if (mission.challenge.mode === "access") {
      if (!Array.isArray(answer) || answer.some(index =>
        !Number.isInteger(index) || index < 0 || index >= mission.challenge.employees.length
      )) return null;
      const selected = [...new Set(answer)].sort((a, b) => a - b);
      const expected = [...mission.challenge.correctApprovals].sort((a, b) => a - b);
      isCorrect = selected.length === answer.length &&
        selected.length === expected.length &&
        selected.every((index, i) => index === expected[i]);
    } else if (mission.challenge.mode === "sequence") {
      if (!Array.isArray(answer) || answer.length !== mission.challenge.correctOrder.length ||
          answer.some(id => !mission.challenge.actions.some(action => action.id === id))) return null;
      isCorrect = answer.every((id, index) => id === mission.challenge.correctOrder[index]);
    } else {
      if (!Number.isInteger(answer) || answer < 0 ||
          answer >= mission.challenge.answers.length) return null;
      isCorrect = answer === mission.challenge.correct;
    }
    if (isCorrect) this.pendingDecision = { missionId: mission.id, isCorrect: true };
    return {
      isCorrect,
      explanation: isCorrect
        ? mission.challenge.explanation
        : mission.challenge.consequences
          ? mission.challenge.consequences[answer]
          : mission.challenge.incorrectExplanation
    };
  }

  finishChallenge() {
    const mission = this.activeMission;
    if (!mission || !this.pendingDecision ||
        this.pendingDecision.missionId !== mission.id ||
        this.pendingDecision.isCorrect !== true ||
        this.missionProgress(mission.id).challengeComplete) return null;
    const progress = this.missionProgress(mission.id);
    progress.challengeComplete = true;
    this.state.completedMissions.push(mission.id);
    this.state.score += 10;
    this.state.score += 25;
    if (!this.state.achievements.includes(mission.achievement)) {
      this.state.achievements.push(mission.achievement);
    }
    this.pendingDecision = null;
    if (this.state.completedMissions.length === MISSION_DATA.length) {
      this.state.currentMission = MISSION_DATA.length + 1;
      if (!this.state.achievements.includes("Security Defender")) {
        this.state.achievements.push("Security Defender");
      }
    } else {
      const nextMission = MISSION_DATA.find(item =>
        !this.state.completedMissions.includes(item.id)
      );
      this.state.currentMission = nextMission ? nextMission.id : MISSION_DATA.length + 1;
    }
    this.onChange({
      type: this.state.currentMission === MISSION_DATA.length + 1 ? "game-complete" : "mission-complete",
      mission,
      nextMission: this.activeMission
    });
    return { mission, nextMission: this.activeMission };
  }

  triggerEmergency() {
    if (!this.state.completedMissions.includes(2) ||
        this.state.emergencyStage !== "none") return false;
    this.state.emergencyStage = "alert";
    this.onChange({ type: "emergency-alert" });
    return true;
  }

  acknowledgeEmergency() {
    if (this.state.emergencyStage !== "alert") return false;
    this.state.emergencyStage = "investigate";
    this.onChange({ type: "emergency-acknowledged" });
    return true;
  }

  answerEmergencyChallenge(answerIndex) {
    if (this.state.emergencyStage !== "investigate" ||
        !Number.isInteger(answerIndex) || answerIndex < 0 ||
        answerIndex >= EMERGENCY_CHALLENGE.answers.length) return null;
    const isCorrect = answerIndex === EMERGENCY_CHALLENGE.correct;
    if (isCorrect) {
      this.pendingEmergencyDecision = true;
      this.state.emergencyStage = "decision";
    }
    return {
      isCorrect,
      explanation: isCorrect
        ? EMERGENCY_CHALLENGE.explanation
        : EMERGENCY_CHALLENGE.consequences[answerIndex]
    };
  }

  finishEmergencyDecision() {
    if (this.state.emergencyStage !== "decision" ||
        typeof this.pendingEmergencyDecision !== "boolean") return false;
    const isCorrect = this.pendingEmergencyDecision;
    this.pendingEmergencyDecision = null;
    this.state.emergencyStage = "complete";
    if (isCorrect) {
      this.state.score += 10;
      if (!this.state.achievements.includes("Rapid Responder")) {
        this.state.achievements.push("Rapid Responder");
      }
    }
    this.onChange({ type: "emergency-complete", isCorrect });
    return true;
  }

  saveState() {
    return {
      currentMission: this.state.currentMission,
      completedMissions: [...this.state.completedMissions],
      objectives: JSON.parse(JSON.stringify(this.state.objectives)),
      achievements: [...this.state.achievements],
      score: this.state.score,
      missionSetVersion: 2,
      emergencyStage: this.state.emergencyStage,
      sideQuestRewards: [...this.state.sideQuestRewards]
    };
  }
}
