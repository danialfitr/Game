const LEARNING_LESSONS = [
  {
    id: "lesson-1",
    number: 1,
    shortTitle: "Intro to Insider Threat",
    title: "Introduction to Insider Threat",
    badge: "FOUNDATIONS",
    icon: "🛡",
    summary: "Understand what insider threats are, why trusted access matters, and how they differ from external attacks.",
    cards: [
      {
        heading: "What Is an Insider Threat?",
        points: [
          "An insider threat is a security risk that comes from people inside an organization who have authorized access to its systems, facilities, or data.",
          "Insiders include current or former employees, contractors, interns, or trusted partners.",
          "Because they already hold valid accounts and badges, their activity happens inside the company's security perimeter."
        ],
        exampleTitle: "SecureTech Example · Trusted Access",
        exampleText: "At SecureTech Solutions, an engineer like Daniel already has legitimate access to project folders for daily work. No firewall block triggers when he opens those files."
      },
      {
        heading: "Why Insider Threats Are Dangerous",
        points: [
          "Organizations place trust in staff so work can get done efficiently.",
          "Trusted individuals often know where sensitive data is stored and how normal workflows operate.",
          "Whether intentional or accidental, misuse of trusted access can expose confidential records, disrupt operations, or damage customer trust."
        ],
        exampleTitle: "Impact on the Organization",
        exampleText: "A single unapproved copy of a design draft on a personal drive leaves SecureTech's protection and can easily be lost, shared, or exposed."
      },
      {
        heading: "Insider vs. External Cyber Threats",
        points: [
          "External threats come from outsiders (hackers, scammers, or malware) trying to break in without authorized access.",
          "Insider threats involve authorized access being misused, handled carelessly, or taken over.",
          "Notice the key difference: external attackers try to bypass defenses, while insiders already operate inside them."
        ],
        exampleTitle: "Quick Comparison",
        exampleText: "External threat: an outsider sends a phishing email to steal a password. Insider threat: a staff member with valid access copies confidential records onto a personal USB."
      }
    ]
  },
  {
    id: "lesson-2",
    number: 2,
    shortTitle: "Types of Insider Threats",
    title: "Types of Insider Threats",
    badge: "3 CATEGORIES",
    icon: "⚑",
    summary: "Distinguish between Malicious, Negligent, and Compromised insiders using realistic workplace scenarios.",
    cards: [
      {
        heading: "1. Malicious Insider",
        points: [
          "A Malicious Insider intentionally misuses authorized access to harm an organization, steal data, or gain personal benefit.",
          "Motivations can include financial gain, grievance, or taking company property to a competitor.",
          "Key trait: deliberate intent to bypass rules or cause harm."
        ],
        exampleTitle: "Scenario · Deliberate Data Theft",
        exampleText: "Before resigning from SecureTech, a contractor intentionally downloads confidential client pricing lists and secretly exports them to sell to a rival firm."
      },
      {
        heading: "2. Negligent Insider",
        points: [
          "A Negligent Insider unintentionally creates security risks through carelessness, shortcuts, mistakes, or failing to follow policy.",
          "There is no desire to harm the organization—often the employee is just trying to work faster or from home.",
          "Even without bad intent, policy shortcuts still put confidential information at risk."
        ],
        exampleTitle: "Scenario · Policy Shortcut",
        exampleText: "Daniel copies project drafts to an unapproved personal USB drive so he can finish work at home while his remote-work request is pending. He means no harm, yet creates an exposure risk."
      },
      {
        heading: "3. Compromised Insider",
        points: [
          "A Compromised Insider is an employee or trusted account whose legitimate access is secretly misused by an external attacker.",
          "Attackers often hijack trusted accounts through phishing, reused passwords, or unpatched devices.",
          "Logs may look like normal employee activity even though someone else is controlling the account."
        ],
        exampleTitle: "Scenario · Hijacked Account",
        exampleText: "A manager clicks a fake IT login link and enters their credentials. An outside attacker then uses that real account to query SecureTech's server archive."
      }
    ]
  },
  {
    id: "lesson-3",
    number: 3,
    shortTitle: "Warning Signs & Prevention",
    title: "Warning Signs and Prevention",
    badge: "DETECTION & DEFENSE",
    icon: "⌕",
    summary: "Spot early risk indicators and apply core safeguards like least privilege and proper incident reporting.",
    cards: [
      {
        heading: "Common Warning Signs",
        points: [
          "Unauthorized access to confidential information outside an employee's normal job duties.",
          "Improper handling of company data, such as sending work files to personal email or cloud storage.",
          "Suspicious file transfers, unusual bulk downloads, or unapproved use of removable storage devices (like personal USBs).",
          "Weak security awareness—sharing passwords, leaving workstations unlocked, or ignoring verification checks."
        ],
        exampleTitle: "Investigation Reminder",
        exampleText: "A warning sign is a lead to verify—not automatic proof of guilt. Always preserve logs and verify context fairly."
      },
      {
        heading: "Access Control & Least Privilege",
        points: [
          "Access control ensures only verified, authorized people can reach sensitive systems and files.",
          "Least Privilege means giving each user only the minimum access needed to perform their approved job duties.",
          "Reviewing stale service accounts and offboarding access promptly prevents lingering security gaps."
        ],
        exampleTitle: "Why Least Privilege Helps",
        exampleText: "If an employee only has access to their assigned project folder, a mistake or compromised account cannot expose unrelated HR or finance records."
      },
      {
        heading: "Everyday Prevention Practices",
        points: [
          "Follow company security policies and use only authorized devices, networks, and storage.",
          "Protect confidential information: lock your screen, clear unattended desks, and shred or securely dispose of sensitive drafts.",
          "Report unusual activities through proper incident reporting procedures instead of investigating alone or spreading rumors.",
          "Participate in regular cybersecurity awareness training to stay sharp."
        ],
        exampleTitle: "Proper Incident Reporting",
        exampleText: "If you spot a suspicious transfer or lost badge, report it immediately through the approved security channel and leave original records untouched."
      }
    ]
  },
  {
    id: "lesson-4",
    number: 4,
    shortTitle: "Security Responsibilities",
    title: "Employee Security Responsibilities",
    badge: "CIA TRIAD & ETHICS",
    icon: "★",
    summary: "Apply the CIA Triad, responsible resource use, and ethical data handling in everyday work.",
    cards: [
      {
        heading: "The CIA Triad Made Simple",
        points: [
          "Confidentiality: Keep sensitive information private and share it only with authorized people who have a need to know.",
          "Integrity: Keep data and audit logs accurate, complete, and protected from unauthorized changes or deletion.",
          "Availability: Ensure authorized systems, backups, and information work reliably when staff need them."
        ],
        exampleTitle: "CIA Triad in Action",
        exampleText: "Preserving original logs protects Integrity. Limiting an incident report to Security, HR, and IT protects Confidentiality. Verifying backups protects Availability."
      },
      {
        heading: "Responsible Use & Ethical Handling",
        points: [
          "Use company computers, accounts, and networks responsibly for authorized work.",
          "Handle company and employee information ethically: never snoop in someone else's files or share private records in public chats.",
          "Separate verified facts from assumptions during security reviews so everyone is treated fairly."
        ],
        exampleTitle: "Ethical Investigation Standard",
        exampleText: "Even when a policy violation occurs, keep case details confidential and report facts without accusing someone of malice without proof."
      },
      {
        heading: "Following Security Policies",
        points: [
          "Organizational security policies give everyone clear, fair rules for working safely.",
          "Wait for official approval before using remote workflows or external tools—and ask IT or Security if unsure.",
          "Security is a shared responsibility: every employee helps protect SecureTech."
        ],
        exampleTitle: "Ready for Knowledge Check",
        exampleText: "You have reviewed all four core Insider Threat lessons. Next, test your understanding in the Knowledge Check!"
      }
    ]
  }
];

const KNOWLEDGE_CHECK_QUESTIONS = [
  {
    id: "qc-1",
    lessonId: "lesson-1",
    topic: "Insider vs. External Threat",
    question: "Why can an insider threat be harder to detect than an external cyberattack?",
    answers: [
      "A. Insiders already have authorized access and operate inside normal workflows.",
      "B. Insiders never leave any digital activity logs.",
      "C. External attackers are always blocked by antivirus software.",
      "D. Insiders only target physical paper documents."
    ],
    correct: 0,
    explanation: "Insiders already hold valid accounts and permissions, so their actions occur inside the perimeter and can resemble normal work unless monitored carefully.",
    consequences: [
      "",
      "Insider activity still leaves audit logs—the challenge is distinguishing authorized work from risky or unapproved actions.",
      "External attackers can still get past defenses, but unlike insiders they usually start without valid internal access.",
      "Insiders can pose risks to both digital systems and physical documents."
    ]
  },
  {
    id: "qc-2",
    lessonId: "lesson-2",
    topic: "Types of Insider Threats",
    question: "An employee emails a confidential spreadsheet to their personal account so they can finish a report over the weekend, without intending to harm the company. Which category fits best?",
    answers: [
      "A. External hacker.",
      "B. Malicious insider.",
      "C. Negligent insider.",
      "D. Authorized system auditor."
    ],
    correct: 2,
    explanation: "A Negligent Insider creates security risk unintentionally through carelessness or policy shortcuts—here, bypassing approved systems for convenience.",
    consequences: [
      "This involves an employee using their own company access, not an outsider breaking in.",
      "A Malicious Insider acts deliberately to steal data or cause harm. Here there was no harmful intent, just a risky shortcut.",
      "",
      "Sending confidential company data to a personal email violates policy and is not an authorized audit."
    ]
  },
  {
    id: "qc-3",
    lessonId: "lesson-2",
    topic: "Compromised Insider",
    question: "An employee enters their work password on a convincing phishing site, and an attacker later uses that account to download project files. What type of insider risk is this?",
    answers: [
      "A. Compromised insider.",
      "B. Malicious insider.",
      "C. Normal IT maintenance.",
      "D. Physical tailgating."
    ],
    correct: 0,
    explanation: "A Compromised Insider occurs when an external attacker steals or hijacks a trusted employee's credentials to misuse their authorized access.",
    consequences: [
      "",
      "The employee did not intend to steal files; their account credentials were stolen and abused by an attacker.",
      "Unauthorized downloads by an attacker using stolen credentials are a security incident, not routine maintenance.",
      "Tailgating involves following someone through a physical door, whereas this scenario involves stolen login credentials."
    ]
  },
  {
    id: "qc-4",
    lessonId: "lesson-3",
    topic: "Warning Signs & Removable Media",
    question: "An employee copies confidential company files to a personal USB device without authorization. What is the main security concern?",
    answers: [
      "A. Improved productivity.",
      "B. Potential unauthorized disclosure of confidential information.",
      "C. Normal employee activity.",
      "D. Better backup management."
    ],
    correct: 1,
    explanation: "Copying confidential files to an unapproved personal USB moves sensitive data outside company controls, creating a high risk of unauthorized disclosure or loss.",
    consequences: [
      "Convenience never justifies bypassing security controls for confidential company data.",
      "",
      "Using an unauthorized personal USB for confidential files violates security policy and is a warning sign.",
      "Approved enterprise backups—not unapproved personal USB drives—are used to protect data safely."
    ]
  },
  {
    id: "qc-5",
    lessonId: "lesson-3",
    topic: "Least Privilege & Reporting",
    question: "You notice a coworker's workstation logged a suspicious bulk export to an unfamiliar folder. According to security best practices, what should you do?",
    answers: [
      "A. Post the coworker's name in the public team chat to warn everyone.",
      "B. Delete the log entry in case it was a mistake.",
      "C. Grant yourself admin access to inspect their private folders.",
      "D. Preserve the record and report it promptly through the approved security channel."
    ],
    correct: 3,
    explanation: "Preserving original records and reporting through approved channels protects evidence integrity, fairness, and confidentiality while authorized responders investigate.",
    consequences: [
      "Public accusations damage fairness and confidentiality before the facts are verified.",
      "Deleting logs destroys potential evidence and violates data integrity.",
      "Employees should follow Least Privilege and never inspect another person's files without authorization.",
      ""
    ]
  },
  {
    id: "qc-6",
    lessonId: "lesson-4",
    topic: "CIA Triad & Responsibilities",
    question: "Which security principle is MOST directly protected when you ensure only authorized responders can read a confidential incident report, without altering its original logs?",
    answers: [
      "A. Confidentiality (need-to-know access) and Integrity (unaltered logs).",
      "B. Availability and open public sharing.",
      "C. Unlimited access for convenience.",
      "D. Ignoring company policy to save time."
    ],
    correct: 0,
    explanation: "Confidentiality restricts sensitive information to authorized people with a need to know, while Integrity keeps original records accurate and unaltered.",
    consequences: [
      "",
      "Publicly sharing an incident report violates Confidentiality.",
      "Unlimited access violates Least Privilege and puts both Confidentiality and Integrity at risk.",
      "Security policies exist to protect data and guide fair, consistent responses."
    ]
  }
];

const TUTORIAL_STEPS = [
  {
    id: "movement",
    letter: "A",
    title: "Movement Controls",
    touchInstruction: "Drag the virtual joystick at the bottom-left to walk around the Training Wing in different directions.",
    desktopInstruction: "Use WASD or Arrow keys (or the touch joystick on mobile) to walk in different directions."
  },
  {
    id: "interaction",
    letter: "B",
    title: "Interacting with Characters",
    touchInstruction: "Walk near Coach Kai and tap the INTERACT button (bottom-right) or tap Coach Kai directly.",
    desktopInstruction: "Walk near Coach Kai and press E (or click INTERACT on touch devices) to start a conversation."
  },
  {
    id: "mission",
    letter: "C",
    title: "Missions & Objectives",
    touchInstruction: "Follow the yellow path and objective tracker (top-left). Walk to the Training Terminal and tap INTERACT.",
    desktopInstruction: "Check the Mission Tracker (top-left) and navigation arrow. Walk to the Training Terminal and press E."
  },
  {
    id: "challenge",
    letter: "D",
    title: "Security Challenges",
    touchInstruction: "Inspect the Training Terminal again with INTERACT to solve your first cybersecurity decision challenge.",
    desktopInstruction: "Press E at the Training Terminal to open and solve your first cybersecurity decision challenge."
  },
  {
    id: "store",
    letter: "E",
    title: "Security Points & Store",
    touchInstruction: "Tap the STORE button (top-right) to view Security Points, buy or equip an item, then close the Store.",
    desktopInstruction: "Click the STORE button (top-right) to spend Security Points, customize your look, and close the Store."
  },
  {
    id: "pauseInventory",
    letter: "F",
    title: "Inventory & Pause Menu",
    touchInstruction: "Tap ITEMS to inspect your Training Handbook, then tap MENU to pause and Resume gameplay.",
    desktopInstruction: "Press I (or ITEMS) to inspect your inventory, then press ESC (or MENU) to pause and Resume."
  }
];

const QUIZ_POINTS_PER_QUESTION = 10;
const TUTORIAL_COMPLETION_BONUS = 20;
const MAX_LEARNING_REWARD =
  KNOWLEDGE_CHECK_QUESTIONS.length * QUIZ_POINTS_PER_QUESTION + TUTORIAL_COMPLETION_BONUS;

class LearningSystem {
  constructor(savedState = {}, quests = null, onChange = () => {}) {
    this.quests = quests;
    this.onChange = onChange;
    const validLessonIds = new Set(LEARNING_LESSONS.map(lesson => lesson.id));
    const validQuestionIds = new Set(KNOWLEDGE_CHECK_QUESTIONS.map(question => question.id));

    const completedLessons = Array.isArray(savedState.completedLessons)
      ? [...new Set(savedState.completedLessons.filter(id => validLessonIds.has(id)))]
      : [];

    const savedQuiz = savedState.quiz && typeof savedState.quiz === "object"
      ? savedState.quiz : {};
    const answeredCorrectly = Array.isArray(savedQuiz.answeredCorrectly)
      ? [...new Set(savedQuiz.answeredCorrectly.filter(id => validQuestionIds.has(id)))]
      : [];
    const firstTryCorrect = Array.isArray(savedQuiz.firstTryCorrect)
      ? [...new Set(savedQuiz.firstTryCorrect.filter(id => validQuestionIds.has(id)))]
      : [];
    const attemptedWrong = Array.isArray(savedQuiz.attemptedWrong)
      ? [...new Set(savedQuiz.attemptedWrong.filter(id => validQuestionIds.has(id)))]
      : [];
    const rewardedQuestionIds = Array.isArray(savedQuiz.rewardedQuestionIds)
      ? [...new Set(savedQuiz.rewardedQuestionIds.filter(id => validQuestionIds.has(id)))]
      : [];
    const currentIndex = Number.isInteger(savedQuiz.currentIndex)
      ? Math.max(0, Math.min(KNOWLEDGE_CHECK_QUESTIONS.length - 1, savedQuiz.currentIndex))
      : 0;
    const quizCompleted = savedQuiz.completed === true &&
      answeredCorrectly.length === KNOWLEDGE_CHECK_QUESTIONS.length;

    const savedTutorial = savedState.tutorial && typeof savedState.tutorial === "object"
      ? savedState.tutorial : {};
    const savedSteps = savedTutorial.steps && typeof savedTutorial.steps === "object"
      ? savedTutorial.steps : {};
    const tutorialSteps = {};
    for (const step of TUTORIAL_STEPS) {
      tutorialSteps[step.id] = savedSteps[step.id] === true || savedTutorial.completed === true;
    }
    const tutorialCompleted = savedTutorial.completed === true ||
      TUTORIAL_STEPS.every(step => tutorialSteps[step.id]);

    this.state = {
      completedLessons,
      quiz: {
        currentIndex,
        answeredCorrectly,
        firstTryCorrect,
        attemptedWrong,
        rewardedQuestionIds,
        completed: quizCompleted
      },
      tutorial: {
        steps: tutorialSteps,
        completed: tutorialCompleted,
        rewardClaimed: savedTutorial.rewardClaimed === true
      },
      storyModeUnlocked: savedState.storyModeUnlocked === true ||
        (completedLessons.length === LEARNING_LESSONS.length && quizCompleted && tutorialCompleted)
    };
  }

  get completedLessons() {
    return [...this.state.completedLessons];
  }

  isLessonCompleted(lessonId) {
    return this.state.completedLessons.includes(lessonId);
  }

  get allLessonsCompleted() {
    return LEARNING_LESSONS.every(lesson => this.state.completedLessons.includes(lesson.id));
  }

  get quizCompleted() {
    return this.state.quiz.completed;
  }

  get tutorialCompleted() {
    return this.state.tutorial.completed;
  }

  get learningCenterCompleted() {
    return this.allLessonsCompleted && this.quizCompleted;
  }

  get storyModeUnlocked() {
    return this.state.storyModeUnlocked;
  }

  get overallProgressPercent() {
    const total = LEARNING_LESSONS.length + KNOWLEDGE_CHECK_QUESTIONS.length + TUTORIAL_STEPS.length;
    const completedTutorials = TUTORIAL_STEPS.filter(step => this.state.tutorial.steps[step.id]).length;
    const done = this.state.completedLessons.length +
      this.state.quiz.answeredCorrectly.length +
      completedTutorials;
    return Math.round((done / total) * 100);
  }

  get quizFirstTryScore() {
    return this.state.quiz.firstTryCorrect.length;
  }

  get quizMasteredCount() {
    return this.state.quiz.answeredCorrectly.length;
  }

  get totalQuizQuestions() {
    return KNOWLEDGE_CHECK_QUESTIONS.length;
  }

  get nextTutorialStep() {
    return TUTORIAL_STEPS.find(step => !this.state.tutorial.steps[step.id]) || null;
  }

  completeLesson(lessonId) {
    const exists = LEARNING_LESSONS.some(lesson => lesson.id === lessonId);
    if (!exists) return false;
    if (this.state.completedLessons.includes(lessonId)) return false;
    this.state.completedLessons.push(lessonId);
    this.updateUnlockStatus();
    this.onChange({ type: "lesson-completed", lessonId });
    return true;
  }

  isQuestionAnswered(questionId) {
    return this.state.quiz.answeredCorrectly.includes(questionId);
  }

  answerQuizQuestion(questionId, answerIndex) {
    const question = KNOWLEDGE_CHECK_QUESTIONS.find(item => item.id === questionId);
    if (!question || !Number.isInteger(answerIndex) ||
        answerIndex < 0 || answerIndex >= question.answers.length) {
      return null;
    }

    const alreadyAnswered = this.isQuestionAnswered(questionId);
    const isCorrect = answerIndex === question.correct;

    if (!isCorrect) {
      if (!alreadyAnswered && !this.state.quiz.attemptedWrong.includes(questionId)) {
        this.state.quiz.attemptedWrong.push(questionId);
      }
      this.onChange({ type: "quiz-incorrect", questionId });
      return {
        isCorrect: false,
        explanation: question.consequences[answerIndex] || question.explanation,
        pointsAwarded: 0
      };
    }

    let pointsAwarded = 0;
    if (!alreadyAnswered) {
      this.state.quiz.answeredCorrectly.push(questionId);
      if (!this.state.quiz.attemptedWrong.includes(questionId) &&
          !this.state.quiz.firstTryCorrect.includes(questionId)) {
        this.state.quiz.firstTryCorrect.push(questionId);
      }
    }

    if (!this.state.quiz.rewardedQuestionIds.includes(questionId)) {
      const awarded = this.quests && typeof this.quests.awardLearningPoints === "function"
        ? this.quests.awardLearningPoints(QUIZ_POINTS_PER_QUESTION)
        : true;
      if (awarded) {
        this.state.quiz.rewardedQuestionIds.push(questionId);
        pointsAwarded = QUIZ_POINTS_PER_QUESTION;
      }
    }

    if (this.state.quiz.answeredCorrectly.length === KNOWLEDGE_CHECK_QUESTIONS.length) {
      this.state.quiz.completed = true;
    }
    this.updateUnlockStatus();
    this.onChange({ type: "quiz-correct", questionId, pointsAwarded });

    return {
      isCorrect: true,
      explanation: question.explanation,
      pointsAwarded
    };
  }

  setQuizIndex(index) {
    if (!Number.isInteger(index)) return;
    this.state.quiz.currentIndex = Math.max(0, Math.min(KNOWLEDGE_CHECK_QUESTIONS.length - 1, index));
  }

  resetQuizAttemptStateForReview() {
    // Allow replaying the quiz for practice without erasing mastery or re-awarding points.
    this.state.quiz.currentIndex = 0;
  }

  completeTutorialStep(stepId) {
    if (!TUTORIAL_STEPS.some(step => step.id === stepId)) return false;
    if (this.state.tutorial.steps[stepId]) return false;
    this.state.tutorial.steps[stepId] = true;
    if (TUTORIAL_STEPS.every(step => this.state.tutorial.steps[step.id])) {
      this.finishTutorial();
    } else {
      this.onChange({ type: "tutorial-step", stepId });
    }
    return true;
  }

  finishTutorial() {
    const wasCompleted = this.state.tutorial.completed;
    for (const step of TUTORIAL_STEPS) {
      this.state.tutorial.steps[step.id] = true;
    }
    this.state.tutorial.completed = true;
    let bonusAwarded = 0;
    if (!this.state.tutorial.rewardClaimed) {
      const awarded = this.quests && typeof this.quests.awardLearningPoints === "function"
        ? this.quests.awardLearningPoints(TUTORIAL_COMPLETION_BONUS)
        : true;
      if (awarded) {
        this.state.tutorial.rewardClaimed = true;
        bonusAwarded = TUTORIAL_COMPLETION_BONUS;
      }
    }
    this.updateUnlockStatus();
    if (!wasCompleted || bonusAwarded > 0) {
      this.onChange({ type: "tutorial-completed", bonusAwarded });
    }
    return { bonusAwarded };
  }

  updateUnlockStatus() {
    if (this.allLessonsCompleted && this.quizCompleted && this.tutorialCompleted) {
      this.unlockStoryMode();
    }
  }

  unlockStoryMode() {
    if (this.state.storyModeUnlocked) return false;
    this.state.storyModeUnlocked = true;
    this.onChange({ type: "story-mode-unlocked" });
    return true;
  }

  saveState() {
    return {
      completedLessons: [...this.state.completedLessons],
      quiz: {
        currentIndex: this.state.quiz.currentIndex,
        answeredCorrectly: [...this.state.quiz.answeredCorrectly],
        firstTryCorrect: [...this.state.quiz.firstTryCorrect],
        attemptedWrong: [...this.state.quiz.attemptedWrong],
        rewardedQuestionIds: [...this.state.quiz.rewardedQuestionIds],
        completed: this.state.quiz.completed
      },
      tutorial: {
        steps: { ...this.state.tutorial.steps },
        completed: this.state.tutorial.completed,
        rewardClaimed: this.state.tutorial.rewardClaimed
      },
      learningCenterCompleted: this.learningCenterCompleted,
      storyModeUnlocked: this.state.storyModeUnlocked
    };
  }
}

class LearningCenterUI {
  constructor(system, hooks = {}) {
    this.system = system;
    this.hooks = hooks;
    this.panel = document.getElementById("learning-center-panel");
    this.eyebrow = document.getElementById("learning-eyebrow");
    this.title = document.getElementById("learning-title");
    this.progressTrack = document.getElementById("learning-progress-track");
    this.body = document.getElementById("learning-body");
    this.closeButton = document.getElementById("learning-close-button");
    this.view = "dashboard";
    this.activeLessonId = LEARNING_LESSONS[0].id;
    this.activeCardIndex = 0;
    this.quizFeedback = null;
    this.quizReviewMode = false;

    this.closeButton.addEventListener("click", () => this.close());
  }

  setSystem(system) {
    this.system = system;
    if (this.isOpen) this.render();
  }

  get isOpen() {
    return !this.panel.classList.contains("hidden");
  }

  open(initialView = "dashboard") {
    this.view = initialView;
    this.quizFeedback = null;
    this.quizReviewMode = false;
    this.render();
    this.panel.classList.remove("hidden");
  }

  openCompletion() {
    this.view = "completion";
    this.quizFeedback = null;
    this.render();
    this.panel.classList.remove("hidden");
  }

  close() {
    this.panel.classList.add("hidden");
    if (this.hooks.onClose) this.hooks.onClose();
  }

  render() {
    this.renderProgressBar();
    this.body.replaceChildren();
    if (this.view === "lesson") {
      this.renderLesson();
    } else if (this.view === "quiz") {
      this.renderQuiz();
    } else if (this.view === "completion") {
      this.renderCompletion();
    } else {
      this.renderDashboard();
    }
  }

  renderProgressBar() {
    this.progressTrack.replaceChildren();
    const stages = [
      {
        label: "1. Lessons (" + this.system.completedLessons.length + "/" + LEARNING_LESSONS.length + ")",
        done: this.system.allLessonsCompleted,
        active: this.view === "lesson" || (this.view === "dashboard" && !this.system.allLessonsCompleted)
      },
      {
        label: "2. Knowledge Check",
        done: this.system.quizCompleted,
        active: this.view === "quiz" || (this.view === "dashboard" && this.system.allLessonsCompleted && !this.system.quizCompleted)
      },
      {
        label: "3. Gameplay Tutorial",
        done: this.system.tutorialCompleted,
        active: this.view === "dashboard" && this.system.quizCompleted && !this.system.tutorialCompleted
      },
      {
        label: "4. Story Unlocked",
        done: this.system.storyModeUnlocked,
        active: this.view === "completion"
      }
    ];
    for (const stage of stages) {
      const pill = document.createElement("span");
      pill.className = "learning-stage-pill" +
        (stage.done ? " done" : "") +
        (stage.active ? " active" : "");
      pill.textContent = (stage.done ? "✓ " : "") + stage.label;
      this.progressTrack.appendChild(pill);
    }
  }

  renderDashboard() {
    this.eyebrow.textContent = "SECURETECH CYBERSECURITY ACADEMY";
    this.title.textContent = "Learning Center";

    const intro = document.createElement("div");
    intro.className = "learning-banner";
    const introCopy = document.createElement("p");
    introCopy.textContent = this.system.storyModeUnlocked
      ? "Training complete! Story Mode is unlocked. You can revisit any lesson, retake the quiz for practice, or replay the interactive tutorial."
      : "Complete all 4 Insider Threat lessons, pass the Knowledge Check, and finish the playable Game Tutorial to unlock Story Mode.";
    const scorePill = document.createElement("span");
    scorePill.className = "learning-sp-badge";
    const sp = this.system.quests ? this.system.quests.score : 0;
    scorePill.textContent = "SECURITY POINTS: " + sp + " · PROGRESS: " + this.system.overallProgressPercent + "%";
    intro.append(introCopy, scorePill);
    this.body.appendChild(intro);

    const grid = document.createElement("div");
    grid.className = "learning-lesson-grid";
    LEARNING_LESSONS.forEach(lesson => {
      const done = this.system.isLessonCompleted(lesson.id);
      const card = document.createElement("button");
      card.type = "button";
      card.className = "learning-lesson-card" + (done ? " completed" : "");
      const top = document.createElement("div");
      top.className = "learning-card-top";
      const icon = document.createElement("span");
      icon.className = "learning-icon";
      icon.textContent = lesson.icon;
      const status = document.createElement("span");
      status.className = "learning-status";
      status.textContent = done ? "COMPLETED" : "LESSON " + lesson.number;
      top.append(icon, status);

      const heading = document.createElement("h3");
      heading.textContent = lesson.title;
      const desc = document.createElement("p");
      desc.textContent = lesson.summary;
      card.append(top, heading, desc);
      card.addEventListener("click", () => {
        this.activeLessonId = lesson.id;
        this.activeCardIndex = 0;
        this.view = "lesson";
        this.render();
      });
      grid.appendChild(card);
    });
    this.body.appendChild(grid);

    const actions = document.createElement("div");
    actions.className = "learning-actions-bar";

    const nextLesson = LEARNING_LESSONS.find(lesson => !this.system.isLessonCompleted(lesson.id)) ||
      LEARNING_LESSONS[0];
    const lessonsBtn = this.makeButton(
      this.system.allLessonsCompleted ? "Review Lessons" : "Start Lesson " + nextLesson.number,
      "learning-action-btn",
      () => {
        this.activeLessonId = nextLesson.id;
        this.activeCardIndex = 0;
        this.view = "lesson";
        this.render();
      }
    );
    actions.appendChild(lessonsBtn);

    const quizBtn = this.makeButton(
      this.system.quizCompleted
        ? "Knowledge Check (" + this.system.quizMasteredCount + "/" + this.system.totalQuizQuestions + ")"
        : "Knowledge Check",
      "learning-action-btn" + (this.system.allLessonsCompleted ? "" : " secondary"),
      () => {
        if (!this.system.allLessonsCompleted) {
          if (this.hooks.onNotify) {
            this.hooks.onNotify("Complete all 4 lessons first to unlock the Knowledge Check.");
          }
          return;
        }
        this.quizFeedback = null;
        if (this.system.quizCompleted) {
          this.quizReviewMode = true;
          this.system.resetQuizAttemptStateForReview();
        }
        this.view = "quiz";
        this.render();
      },
      !this.system.allLessonsCompleted
    );
    actions.appendChild(quizBtn);

    const tutorialBtn = this.makeButton(
      this.system.tutorialCompleted ? "Replay Game Tutorial" : "Start Game Tutorial",
      "learning-action-btn" + (this.system.quizCompleted ? "" : " secondary"),
      () => {
        if (!this.system.quizCompleted) {
          if (this.hooks.onNotify) {
            this.hooks.onNotify("Complete the Knowledge Check first to unlock the Game Tutorial.");
          }
          return;
        }
        this.close();
        if (this.hooks.onStartTutorial) this.hooks.onStartTutorial();
      },
      !this.system.quizCompleted
    );
    actions.appendChild(tutorialBtn);

    if (this.system.storyModeUnlocked) {
      const storyBtn = this.makeButton("Start Story Mode", "learning-action-btn primary-cta", () => {
        this.close();
        if (this.hooks.onStartStoryMode) this.hooks.onStartStoryMode();
      });
      actions.appendChild(storyBtn);
    }

    this.body.appendChild(actions);
  }

  renderLesson() {
    const lesson = LEARNING_LESSONS.find(item => item.id === this.activeLessonId) || LEARNING_LESSONS[0];
    const card = lesson.cards[this.activeCardIndex] || lesson.cards[0];
    this.eyebrow.textContent = "LESSON " + lesson.number + " OF " + LEARNING_LESSONS.length + " · " + lesson.badge;
    this.title.textContent = lesson.title;

    const topNav = document.createElement("div");
    topNav.className = "learning-lesson-tabs";
    LEARNING_LESSONS.forEach(item => {
      const tab = document.createElement("button");
      tab.type = "button";
      tab.className = "learning-lesson-tab" +
        (item.id === lesson.id ? " active" : "") +
        (this.system.isLessonCompleted(item.id) ? " completed" : "");
      tab.textContent = (this.system.isLessonCompleted(item.id) ? "✓ " : "") + "L" + item.number + ": " + item.shortTitle;
      tab.addEventListener("click", () => {
        this.activeLessonId = item.id;
        this.activeCardIndex = 0;
        this.render();
      });
      topNav.appendChild(tab);
    });
    this.body.appendChild(topNav);

    const content = document.createElement("article");
    content.className = "learning-lesson-content";
    const cardMeta = document.createElement("p");
    cardMeta.className = "learning-card-counter";
    cardMeta.textContent = "TOPIC " + (this.activeCardIndex + 1) + " OF " + lesson.cards.length;
    const cardHeading = document.createElement("h3");
    cardHeading.textContent = lesson.icon + " " + card.heading;
    const list = document.createElement("ul");
    list.className = "learning-points";
    card.points.forEach(point => {
      const li = document.createElement("li");
      li.textContent = point;
      list.appendChild(li);
    });

    const example = document.createElement("div");
    example.className = "learning-example-box";
    const exTitle = document.createElement("strong");
    exTitle.textContent = card.exampleTitle;
    const exText = document.createElement("p");
    exText.textContent = card.exampleText;
    example.append(exTitle, exText);

    content.append(cardMeta, cardHeading, list, example);
    this.body.appendChild(content);

    const footer = document.createElement("div");
    footer.className = "learning-actions-bar";

    footer.appendChild(this.makeButton("← Dashboard", "learning-action-btn secondary", () => {
      this.view = "dashboard";
      this.render();
    }));

    if (this.activeCardIndex > 0) {
      footer.appendChild(this.makeButton("Previous Topic", "learning-action-btn secondary", () => {
        this.activeCardIndex -= 1;
        this.render();
      }));
    }

    const isLastCard = this.activeCardIndex >= lesson.cards.length - 1;
    if (!isLastCard) {
      footer.appendChild(this.makeButton("Next Topic →", "learning-action-btn primary-cta", () => {
        this.activeCardIndex += 1;
        this.render();
      }));
    } else {
      const lessonIndex = LEARNING_LESSONS.findIndex(item => item.id === lesson.id);
      const nextLesson = LEARNING_LESSONS[lessonIndex + 1];
      const nextLabel = nextLesson
        ? "Complete & Next Lesson →"
        : "Complete & Start Knowledge Check →";
      footer.appendChild(this.makeButton(nextLabel, "learning-action-btn primary-cta", () => {
        this.system.completeLesson(lesson.id);
        if (this.hooks.onPlaySound) this.hooks.onPlaySound("correct");
        if (nextLesson) {
          this.activeLessonId = nextLesson.id;
          this.activeCardIndex = 0;
          this.render();
        } else {
          this.quizFeedback = null;
          this.view = "quiz";
          this.render();
        }
      }));
    }

    this.body.appendChild(footer);
  }

  renderQuiz() {
    const index = this.system.state.quiz.currentIndex;
    const question = KNOWLEDGE_CHECK_QUESTIONS[index];
    const mastered = this.system.isQuestionAnswered(question.id);
    const showingSummary = this.system.quizCompleted && !this.quizReviewMode && !this.quizFeedback;

    if (showingSummary) {
      this.renderQuizSummary();
      return;
    }

    this.eyebrow.textContent = "INTERACTIVE KNOWLEDGE CHECK · QUESTION " + (index + 1) +
      " OF " + KNOWLEDGE_CHECK_QUESTIONS.length;
    this.title.textContent = question.topic;

    const progressWrap = document.createElement("div");
    progressWrap.className = "learning-quiz-progress";
    const progressText = document.createElement("span");
    progressText.textContent = "Mastered: " + this.system.quizMasteredCount + " / " +
      KNOWLEDGE_CHECK_QUESTIONS.length + " · First-Try Score: " +
      this.system.quizFirstTryScore + " / " + KNOWLEDGE_CHECK_QUESTIONS.length;
    const bar = document.createElement("progress");
    bar.max = KNOWLEDGE_CHECK_QUESTIONS.length;
    bar.value = this.system.quizMasteredCount;
    progressWrap.append(progressText, bar);
    this.body.appendChild(progressWrap);

    const promptBox = document.createElement("div");
    promptBox.className = "learning-quiz-card";
    const qText = document.createElement("p");
    qText.className = "learning-quiz-question";
    qText.textContent = question.question;
    promptBox.appendChild(qText);

    if (this.quizFeedback) {
      const feedback = document.createElement("div");
      feedback.className = "side-quest-feedback " +
        (this.quizFeedback.isCorrect ? "success" : "error");
      const fbTitle = document.createElement("strong");
      fbTitle.textContent = this.quizFeedback.isCorrect
        ? (this.quizFeedback.pointsAwarded > 0
          ? "CORRECT! +" + this.quizFeedback.pointsAwarded + " SECURITY POINTS"
          : "CORRECT! (ALREADY AWARDED)")
        : "NOT QUITE — TRY AGAIN";
      const fbDesc = document.createElement("p");
      fbDesc.textContent = this.quizFeedback.explanation;
      feedback.append(fbTitle, fbDesc);
      promptBox.appendChild(feedback);
    } else if (mastered) {
      const doneNote = document.createElement("p");
      doneNote.className = "learning-status-note";
      doneNote.textContent = "✓ You have already mastered this question. You can review the answers or continue.";
      promptBox.appendChild(doneNote);
    }

    const answersWrap = document.createElement("div");
    answersWrap.className = "side-quest-answers";
    const lockAnswers = Boolean(this.quizFeedback && this.quizFeedback.isCorrect);
    question.answers.forEach((answerText, answerIdx) => {
      const btn = this.makeButton(answerText, "side-quest-answer", () => {
        const result = this.system.answerQuizQuestion(question.id, answerIdx);
        if (!result) return;
        this.quizFeedback = result;
        if (this.hooks.onPlaySound) {
          this.hooks.onPlaySound(result.isCorrect ? "correct" : "incorrect");
        }
        this.render();
      }, lockAnswers);
      answersWrap.appendChild(btn);
    });
    promptBox.appendChild(answersWrap);
    this.body.appendChild(promptBox);

    const footer = document.createElement("div");
    footer.className = "learning-actions-bar";
    footer.appendChild(this.makeButton("← Dashboard", "learning-action-btn secondary", () => {
      this.view = "dashboard";
      this.render();
    }));

    if (index > 0) {
      footer.appendChild(this.makeButton("Previous Question", "learning-action-btn secondary", () => {
        this.system.setQuizIndex(index - 1);
        this.quizFeedback = null;
        this.render();
      }));
    }

    const isLast = index === KNOWLEDGE_CHECK_QUESTIONS.length - 1;
    if (mastered) {
      if (!isLast) {
        footer.appendChild(this.makeButton("Next Question →", "learning-action-btn primary-cta", () => {
          this.system.setQuizIndex(index + 1);
          this.quizFeedback = null;
          this.render();
        }));
      } else {
        footer.appendChild(this.makeButton("View Quiz Results →", "learning-action-btn primary-cta", () => {
          this.quizFeedback = null;
          this.quizReviewMode = false;
          this.renderQuizSummary();
        }));
      }
    } else {
      const note = document.createElement("span");
      note.className = "learning-lock-note";
      note.textContent = "Answer correctly to advance.";
      footer.appendChild(note);
    }

    this.body.appendChild(footer);
  }

  renderQuizSummary() {
    this.body.replaceChildren();
    this.eyebrow.textContent = "KNOWLEDGE CHECK COMPLETE";
    this.title.textContent = "Assessment Results";

    const box = document.createElement("div");
    box.className = "learning-summary-card";
    const scoreHeading = document.createElement("h3");
    scoreHeading.textContent = "Score: " + this.system.quizFirstTryScore + " / " +
      KNOWLEDGE_CHECK_QUESTIONS.length + " First-Try Accuracy (" +
      this.system.quizMasteredCount + "/" + KNOWLEDGE_CHECK_QUESTIONS.length + " Mastered)";
    const summaryText = document.createElement("p");
    summaryText.textContent = "You demonstrated understanding of insider threat types, warning signs, least privilege, incident reporting, and the CIA Triad.";
    const spText = document.createElement("p");
    spText.className = "learning-sp-badge";
    const sp = this.system.quests ? this.system.quests.score : 0;
    spText.textContent = "CURRENT SECURITY POINTS: " + sp;
    box.append(scoreHeading, summaryText, spText);
    this.body.appendChild(box);

    const actions = document.createElement("div");
    actions.className = "learning-actions-bar";
    actions.appendChild(this.makeButton("← Dashboard", "learning-action-btn secondary", () => {
      this.view = "dashboard";
      this.render();
    }));
    actions.appendChild(this.makeButton("Review Questions", "learning-action-btn secondary", () => {
      this.quizReviewMode = true;
      this.system.setQuizIndex(0);
      this.quizFeedback = null;
      this.render();
    }));
    actions.appendChild(this.makeButton("Start Gameplay Tutorial →", "learning-action-btn primary-cta", () => {
      this.close();
      if (this.hooks.onStartTutorial) this.hooks.onStartTutorial();
    }));
    this.body.appendChild(actions);
  }

  renderCompletion() {
    this.eyebrow.textContent = "TRAINING & TUTORIAL COMPLETE";
    this.title.textContent = "Story Mode Unlocked!";

    const box = document.createElement("div");
    box.className = "learning-summary-card completion";
    const headline = document.createElement("h3");
    headline.textContent = "You are ready to investigate at SecureTech Solutions";

    const stats = document.createElement("ul");
    stats.className = "learning-completion-stats";
    const rows = [
      "Insider Threat Lessons: " + this.system.completedLessons.length + " / " + LEARNING_LESSONS.length + " Completed",
      "Knowledge Check Quiz: " + this.system.quizFirstTryScore + " / " + KNOWLEDGE_CHECK_QUESTIONS.length +
        " First-Try (" + this.system.quizMasteredCount + "/" + KNOWLEDGE_CHECK_QUESTIONS.length + " Mastered)",
      "Interactive Game Tutorial: " + (this.system.tutorialCompleted ? "Completed" : "In Progress"),
      "Story Mode Status: " + (this.system.storyModeUnlocked ? "UNLOCKED" : "LOCKED"),
      "Security Points Balance: " + (this.system.quests ? this.system.quests.score : 0) + " SP"
    ];
    rows.forEach(text => {
      const li = document.createElement("li");
      li.textContent = "✓ " + text;
      stats.appendChild(li);
    });

    const tip = document.createElement("p");
    tip.textContent = "You can revisit the Learning Center anytime from the Main Menu to review lessons or practice the quiz.";
    box.append(headline, stats, tip);
    this.body.appendChild(box);

    const actions = document.createElement("div");
    actions.className = "learning-actions-bar";
    actions.appendChild(this.makeButton("Return to Main Menu", "learning-action-btn secondary", () => {
      this.close();
      if (this.hooks.onReturnToMenu) this.hooks.onReturnToMenu();
    }));
    actions.appendChild(this.makeButton("START STORY MODE", "learning-action-btn primary-cta", () => {
      this.close();
      if (this.hooks.onStartStoryMode) this.hooks.onStartStoryMode();
    }));
    this.body.appendChild(actions);
  }

  makeButton(label, className, handler, disabled = false) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = className;
    button.textContent = label;
    button.disabled = disabled;
    button.addEventListener("click", handler);
    return button;
  }
}
