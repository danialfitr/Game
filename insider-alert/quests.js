const MISSION_DATA = [
  {
    id: 1,
    title: "A Suspicious Beginning",
    description: "Meet the response team, learn the limits of an alert, and establish a fair investigation.",
    learningSummary: "Audit records can identify activity for review, but they do not prove intent. Verify authorization and preserve the original logs.",
    achievement: "Audit Trail Analyst",
    objectives: [
      { id: "talk-team-leader", text: "Brief with the Security Team Leader.", npcId: "security-officer" },
      { id: "talk-it-manager", text: "Meet the IT Manager and verify the initial report.", npcId: "it-manager" },
      { id: "visit-open-office", text: "Visit the Open Office.", room: "Open Office" },
      { id: "talk-regular-employee", text: "Ask a colleague what they observed.", npcId: "regular-employee" },
      { id: "inspect-workstation-log", text: "Preserve and review the workstation access log.", objectId: "workstation-log" }
    ],
    challengeObjectId: "workstation-log",
    challenge: {
      mode: "investigation",
      scenario: "Daniel's workstation shows confidential-file access and a personal USB event. The alert is unverified. What is the appropriate first response?",
      learning: "Security Education, Training and Awareness · Insider Threat",
      records: [
        { time: "16:42", identity: "Daniel Ortiz", record: "Project Helix drafts opened", context: "Assigned engineer; work ticket still being checked" },
        { time: "16:48", identity: "Daniel Ortiz", record: "Personal USB connected", context: "No authorization request is recorded" },
        { time: "16:49", identity: "Archive service", record: "Project folder indexed", context: "Owner label may be stale; identity not yet verified" }
      ],
      answers: [
        "A. Tell the whole office that Daniel stole company files.",
        "B. Preserve the original records and report the unverified activity through the authorized channel.",
        "C. Delete the alert because the archive-service entry might be a false positive."
      ],
      correct: 1,
      explanation: "Correct. The records justify a careful review, not a conclusion about intent. Preserve them, report through the approved channel, and verify context.",
      consequences: [
        "An access record is a lead, not proof of theft. Public accusations harm fairness and confidentiality.",
        "",
        "Deleting the alert could destroy useful evidence. Preserve the original and let authorized responders verify the service identity."
      ]
    }
  },
  {
    id: 2,
    title: "The Investigation",
    description: "Interview Daniel and colleagues, compare access records with work duties, and check removable-media authorization.",
    learningSummary: "Use only approved, authorized removable media. Do not browse or copy files from an unknown device; report it and follow IT procedures.",
    achievement: "Media Safety Advocate",
    objectives: [
      { id: "talk-daniel", text: "Hear Daniel's explanation without assuming intent.", npcId: "daniel" },
      { id: "talk-hr-manager", text: "Ask HR to verify the offboarding and remote-work request.", npcId: "hr-manager" },
      { id: "talk-endpoint-tech", text: "Check the workstation asset history with Jordan.", npcId: "suspicious-employee" },
      { id: "visit-it-department", text: "Visit the IT Department.", room: "IT Department" },
      { id: "talk-network-admin", text: "Review the identity and access records with Aisha.", npcId: "network-admin" },
      { id: "inspect-usb-device", text: "Inspect the USB authorization record without opening the device.", objectId: "usb-terminal" },
      { id: "review-access-report", text: "Compare the case access with assigned duties.", objectId: "access-report" }
    ],
    challengeObjectId: "usb-terminal",
    challenge: {
      mode: "usb",
      scenario: "The authorization record is blank, and the USB is sealed in the approved evidence locker. How should the investigation proceed?",
      learning: "Confidentiality · Removable Media",
      facts: [
        ["Registered owner", "Personal device reported by Daniel"],
        ["Authorization", "No approved request recorded"],
        ["Handling note", "Preserve the device; do not browse, copy, or alter its contents"],
        ["Open question", "Was the transfer intentional, and what files were involved?"]
      ],
      answers: [
        "A. Ask an authorized responder to preserve and examine it under the evidence procedure.",
        "B. Open it yourself to see whether Daniel copied confidential files.",
        "C. Copy its contents to a new device so several teams can review them."
      ],
      correct: 0,
      explanation: "Correct. Preserve the device and let authorized responders use the approved evidence procedure. Its presence does not establish what was copied or why.",
      consequences: [
        "",
        "Opening the device without authorization can alter evidence and expose data. Use the approved evidence procedure.",
        "Creating extra copies increases exposure and weakens evidence handling. Preserve the original and restrict access."
      ]
    }
  },
  {
    id: 3,
    title: "The Security Breach",
    description: "Respond to a second, more serious alert while preserving evidence and limiting exposure through authorized procedures.",
    learningSummary: "Report promptly, preserve original evidence, request proportionate access restrictions through authorized procedures, then escalate and document.",
    achievement: "Incident Response Steward",
    objectives: [
      { id: "visit-server-room", text: "Check the server room for the second alert's source.", room: "Server Room" },
      { id: "inspect-server-audit", text: "Review the server audit summary.", objectId: "server-room-terminal" },
      { id: "visit-security-office", text: "Return to the Security Office.", room: "Security Office" },
      { id: "talk-security-officer", text: "Coordinate with the Security Team Leader.", npcId: "security-officer" },
      { id: "review-incident-evidence", text: "Preserve the incident response record.", objectId: "incident-record" }
    ],
    challengeObjectId: "incident-record",
    challenge: {
      mode: "sequence",
      scenario: "A second alert shows the project archive being queried by a service identity with a stale owner label. Arrange the response actions in a sound order.",
      learning: "Contingency Planning · Incident Management · Evidence Preservation",
      actions: [
        { id: "report", text: "Report the alert through the approved incident channel." },
        { id: "preserve", text: "Preserve relevant logs and evidence without alteration." },
        { id: "restrict", text: "Request proportionate access restrictions through authorized procedures." },
        { id: "escalate", text: "Escalate to responders and document actions taken." }
      ],
      startOrder: ["restrict", "escalate", "preserve", "report"],
      correctOrder: ["report", "preserve", "restrict", "escalate"],
      explanation: "Correct. Report promptly, preserve the original records, request proportionate restrictions through authorized responders, then escalate and document.",
      incorrectExplanation: "Report promptly and preserve the original evidence first. Authorized responders can then apply proportionate restrictions, escalate, and document."
    }
  },
  {
    id: 4,
    title: "The Truth Behind Trust",
    description: "Interview Daniel fairly and connect the human context with the technical evidence before deciding what it proves.",
    learningSummary: "Investigations should be factual, proportionate, confidential, and fair to everyone involved. Follow organizational policy and applicable law.",
    achievement: "Trusted Professional",
    objectives: [
      { id: "visit-meeting-room", text: "Prepare the confidential interview in the Meeting Room.", room: "Meeting Room" },
      { id: "talk-hr-final", text: "Confirm the pending request and employee context with HR.", npcId: "hr-manager" },
      { id: "talk-daniel-final", text: "Interview Daniel and record his account fairly.", npcId: "daniel" },
      { id: "inspect-investigation-board", text: "Compare the timeline and discover the stale service-account mapping.", objectId: "investigation-board" },
      { id: "review-security-policy", text: "Review the company security policy.", objectId: "security-policy" }
    ],
    challengeObjectId: "security-policy",
    challenge: {
      mode: "ethics",
      scenario: "Daniel says he copied project drafts to finish a delayed task at home. The evidence confirms an unauthorized transfer, but does not establish malicious intent. What should the report say?",
      learning: "Law and Ethics · Confidentiality · Responsible Investigation",
      conversation: [
        { speaker: "Daniel Ortiz · Employee", text: "I thought I could finish the approved work from home. I should have asked before using my own device." },
        { speaker: "Mira Chen · HR Manager", text: "The request was not approved in time. Keep that context confidential and separate it from what the logs prove." }
      ],
      answers: [
        "A. State that Daniel deliberately stole data because the USB event is recorded.",
        "B. Record the unauthorized transfer and pending request as facts; state that intent is not established.",
        "C. Promise Daniel the company will drop the review if he resigns quietly."
      ],
      correct: 1,
      explanation: "Correct. Separate verified actions from assumptions about motive, include relevant context, protect confidentiality, and let authorized decision-makers apply policy.",
      consequences: [
        "The USB event supports an unauthorized transfer, not a conclusion about motive. Unsupported claims undermine a fair investigation.",
        "",
        "Do not promise outcomes or suppress a report. Preserve the record and refer it through the authorized process."
      ]
    }
  },
  {
    id: 5,
    title: "Security Never Sleeps",
    description: "Present a balanced finding to authorized people, review the consequences, and close the case with lessons for SecureTech.",
    learningSummary: "Share findings only with people who have an authorized need to know. Close the incident with factual findings, proportionate actions, and documented control improvements.",
    achievement: "Evidence-Led Investigator",
    objectives: [
      { id: "visit-final-review", text: "Return to the Security Office for the final review.", room: "Security Office" },
      { id: "talk-final-team-leader", text: "Agree the response actions with the Security Team Leader.", npcId: "security-officer" },
      { id: "inspect-final-report", text: "Review the final findings and control recommendations.", objectId: "final-findings-report" }
    ],
    challengeObjectId: "final-findings-report",
    challenge: {
      mode: "access",
      scenario: "The findings are complete. Select only the people who need the report to handle security, employment, and system-remediation actions. Do not disclose it broadly.",
      learning: "Need-to-Know · Confidentiality · Incident Closure",
      employees: [
        {
          name: "Priya Nair",
          role: "Security Team Leader",
          responsibility: "Coordinate the incident response",
          request: "Review the findings and approve documented security actions",
          appropriate: true
        },
        {
          name: "Mira Chen",
          role: "HR Manager",
          responsibility: "Manage the confidential employee process",
          request: "Review relevant verified facts through the approved HR process",
          appropriate: true
        },
        {
          name: "Leila Morgan",
          role: "IT Manager",
          responsibility: "Remediate access and service-account controls",
          request: "Review technical evidence needed to fix the access-control gap",
          appropriate: true
        },
        {
          name: "All SecureTech staff",
          role: "General mailing list",
          responsibility: "No incident-response duty",
          request: "Receive Daniel's name and the complete case file",
          appropriate: false
        },
        {
          name: "Personal email account",
          role: "External recipient",
          responsibility: "No approved company role",
          request: "Receive a copy so the findings can be read from home",
          appropriate: false
        }
      ],
      correctApprovals: [0, 1, 2],
      explanation: "Correct. Share relevant findings only with authorized responders who need them for their duties. Keep the report factual and remediate the control gaps.",
      incorrectExplanation: "Use need-to-know access: share the relevant findings with authorized security, HR, and IT responders only. Do not disclose the case broadly or send it to personal accounts."
    }
  }
];

const STORY_DECISION_DATA = {
  initial_response: {
    chapter: 1,
    choices: [
      {
        id: "report",
        label: "Report the unverified alert to Priya and preserve the original logs.",
        consequence: "Priya places an authorized hold on the records before routine rotation. The team can verify the alert without naming a suspect.",
        risk: 0,
        impact: "Timely reporting and evidence preservation"
      },
      {
        id: "accuse",
        label: "Warn the whole office that Daniel may be stealing files.",
        consequence: "A rumor spreads before the facts are checked. HR asks the team to contain the disclosure and restore a fair process.",
        risk: 2,
        impact: "Confidentiality and fairness were put at risk"
      },
      {
        id: "delay",
        label: "Wait until the evidence is certain before notifying anyone.",
        consequence: "The response is delayed and some routine telemetry rotates out before an evidence hold is requested.",
        risk: 2,
        impact: "Timeliness and evidence retention were put at risk"
      }
    ]
  },
  evidence_handling: {
    chapter: 2,
    choices: [
      {
        id: "preserve",
        label: "Keep the device sealed and ask authorized responders to handle it.",
        consequence: "Aisha records the handoff and maintains the evidence trail without making unnecessary copies.",
        risk: 0,
        impact: "Evidence integrity was protected"
      },
      {
        id: "browse",
        label: "Open the device yourself to see which files Daniel copied.",
        consequence: "The evidence log records an unauthorized examination. The team must quarantine the device and qualify later findings.",
        risk: 2,
        impact: "Evidence integrity and confidentiality were put at risk"
      },
      {
        id: "copy",
        label: "Make a second copy so several colleagues can inspect it.",
        consequence: "An extra copy expands exposure and complicates custody. The response team limits access and documents the deviation.",
        risk: 2,
        impact: "Confidentiality and evidence handling were put at risk"
      }
    ]
  },
  interview_approach: {
    chapter: 4,
    choices: [
      {
        id: "open",
        label: "Ask Daniel to walk through the timeline and listen before drawing conclusions.",
        consequence: "Daniel explains the delayed remote-work request. His account is recorded as context, not treated as proof or an excuse.",
        risk: 0,
        impact: "Fairness and professional responsibility were upheld"
      },
      {
        id: "accuse",
        label: "Tell Daniel the investigation already proves he acted maliciously.",
        consequence: "Daniel becomes guarded and HR records that the interview began with an unsupported conclusion.",
        risk: 2,
        impact: "Fairness and trust were put at risk"
      },
      {
        id: "promise",
        label: "Promise Daniel there will be no consequences if he cooperates.",
        consequence: "The promise is outside your authority. HR clarifies that the review must follow policy and cannot guarantee an outcome.",
        risk: 1,
        impact: "Professional boundaries were not maintained"
      }
    ]
  }
};

const SIDE_QUEST_IDS = [
  "clean-desk-policy",
  "phishing-detective",
  "lost-access-card",
  "password-awareness",
  "backup-verification",
  "confidentiality-reminder"
];

const EMERGENCY_CHALLENGE = {
  scenario: "A second alert shows the project archive queried by a service identity with a stale owner label. What is the best first response?",
  learning: "Emergency Incident · Calm, Authorized Response",
  facts: [
    ["Alert source", "Fictional monitoring notice from the server archive"],
    ["Status", "Service-account owner label is not verified"],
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
  if (savedState.missionSetVersion === 3) return savedState;
  const preserveStoryUnlock = migratedState => {
    const learning = migratedState.learning &&
      typeof migratedState.learning === "object" && !Array.isArray(migratedState.learning)
      ? migratedState.learning : {};
    const hasCompletedMission = Array.isArray(migratedState.completedMissions) &&
      migratedState.completedMissions.length > 0;
    return {
      ...migratedState,
      learning: {
        ...learning,
        storyModeUnlocked: learning.storyModeUnlocked === true || hasCompletedMission
      }
    };
  };
  if (savedState.missionSetVersion === 2) {
    const savedObjectives = savedState.objectives &&
      typeof savedState.objectives === "object" && !Array.isArray(savedState.objectives)
      ? savedState.objectives : {};
    const completed = new Set(Array.isArray(savedState.completedMissions)
      ? savedState.completedMissions.filter(id => Number.isInteger(id) && id >= 1 && id <= MISSION_DATA.length)
      : []);
    const objectives = {};
    for (const mission of MISSION_DATA) {
      const source = savedObjectives[String(mission.id)] || {};
      const progress = {};
      for (const objective of mission.objectives) {
        progress[objective.id] = completed.has(mission.id) || source[objective.id] === true;
      }
      progress.challengeComplete = completed.has(mission.id) ||
        (source.challengeComplete === true &&
          mission.objectives.every(objective => progress[objective.id]));
      objectives[String(mission.id)] = progress;
    }
    return preserveStoryUnlock({
      ...savedState,
      missionSetVersion: 3,
      storyIntroSeen: true,
      objectives,
      completedMissions: [...completed]
    });
  }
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
  return preserveStoryUnlock({
    ...savedState,
    missionSetVersion: 3,
    storyIntroSeen: savedState.storyIntroSeen === true ||
      oldCompleted.size > 0 || Object.keys(oldObjectives).length > 0,
    objectives,
    completedMissions
  });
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
      "Trusted Investigator",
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
        ? Math.max(0, Math.min(485, savedState.score)) : 0,
      emergencyStage: savedEmergencyStage === "decision" ? "investigate" : savedEmergencyStage,
      sideQuestRewards,
      storyIntroSeen: savedState.storyIntroSeen === true,
      storyDecisions: this.restoreStoryDecisions(savedState.storyDecisions)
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
      if (!this.state.achievements.includes("Trusted Investigator")) {
        this.state.achievements.push("Trusted Investigator");
      }
    } else {
      const nextMission = MISSION_DATA.find(mission =>
        !this.state.completedMissions.includes(mission.id)
      );
      this.state.currentMission = nextMission ? nextMission.id : MISSION_DATA.length + 1;
      this.state.achievements = this.state.achievements.filter(item =>
        item !== "Security Defender" && item !== "Trusted Investigator"
      );
    }
  }

  restoreStoryDecisions(savedDecisions) {
    const restored = {};
    if (!savedDecisions || typeof savedDecisions !== "object" || Array.isArray(savedDecisions)) {
      return restored;
    }
    for (const [decisionId, choiceId] of Object.entries(savedDecisions)) {
      const decision = STORY_DECISION_DATA[decisionId];
      if (decision && decision.choices.some(choice => choice.id === choiceId)) {
        restored[decisionId] = choiceId;
      }
    }
    return restored;
  }

  get activeMission() {
    return MISSION_DATA.find(mission => mission.id === this.state.currentMission) || null;
  }

  get currentChapter() {
    return Math.min(this.state.currentMission, MISSION_DATA.length);
  }

  get completedChapters() {
    return this.completedMissions;
  }

  get storyIntroSeen() {
    return this.state.storyIntroSeen;
  }

  markStoryIntroSeen() {
    if (this.state.storyIntroSeen) return false;
    this.state.storyIntroSeen = true;
    return true;
  }

  getStoryDecision(decisionId) {
    const choiceId = this.state.storyDecisions[decisionId];
    const decision = STORY_DECISION_DATA[decisionId];
    return decision && decision.choices.find(choice => choice.id === choiceId) || null;
  }

  recordStoryDecision(decisionId, choiceId) {
    const decision = STORY_DECISION_DATA[decisionId];
    const choice = decision && decision.choices.find(item => item.id === choiceId);
    if (!choice || this.state.storyDecisions[decisionId]) return null;
    this.state.storyDecisions[decisionId] = choice.id;
    this.onChange({ type: "story-decision", decisionId, choice });
    return choice;
  }

  getStoryEvaluation() {
    const decisions = Object.entries(this.state.storyDecisions).map(([decisionId, choiceId]) => {
      const decision = STORY_DECISION_DATA[decisionId];
      const choice = decision && decision.choices.find(item => item.id === choiceId);
      return choice ? { decisionId, choice } : null;
    }).filter(Boolean);
    const risks = decisions.filter(item => item.choice.risk > 0);
    const highRisk = risks.filter(item => item.choice.risk > 1).length;
    const rating = decisions.length < Object.keys(STORY_DECISION_DATA).length
      ? "Review incomplete"
      : highRisk > 1
        ? "Investigation compromised"
        : risks.length > 0
          ? "Corrective action needed"
          : "Evidence-led and fair";
    return {
      decisions,
      rating,
      summary: rating === "Evidence-led and fair"
        ? "You protected the evidence, used authorized channels, and heard Daniel's account before reaching a conclusion."
        : rating === "Investigation compromised"
          ? "Several choices put evidence, confidentiality, or fairness at risk. The final report must disclose those limitations and include corrective actions."
          : rating === "Corrective action needed"
            ? "A decision put part of the investigation at risk. The team documented the impact and should strengthen the affected procedure."
            : "This save predates some story decisions. Review the completed chapter records and base conclusions on verified evidence."
    };
  }

  get score() {
    return this.state.score;
  }

  spendPoints(amount) {
    if (!Number.isInteger(amount) || amount < 0 || this.state.score < amount) return false;
    this.state.score -= amount;
    return true;
  }

  awardLearningPoints(amount) {
    if (!Number.isInteger(amount) || amount <= 0 || this.state.score + amount > 485) {
      return false;
    }
    this.state.score += amount;
    this.onChange({ type: "learning-points", amount });
    return true;
  }

  hasSideQuestReward(questId) {
    return this.state.sideQuestRewards.includes(questId);
  }

  awardSideQuestReward(questId) {
    const quest = SIDE_QUEST_DATA.find(item => item.id === questId);
    if (!quest || this.hasSideQuestReward(questId) ||
        this.state.score + quest.reward > 485) return false;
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
      if (!this.state.achievements.includes("Trusted Investigator")) {
        this.state.achievements.push("Trusted Investigator");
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
      missionSetVersion: 3,
      emergencyStage: this.state.emergencyStage,
      sideQuestRewards: [...this.state.sideQuestRewards],
      storyIntroSeen: this.state.storyIntroSeen,
      storyDecisions: { ...this.state.storyDecisions }
    };
  }
}
