const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const questsSource = fs.readFileSync(path.join(__dirname, "..", "quests.js"), "utf8");
const sideQuestSource = fs.readFileSync(path.join(__dirname, "..", "side-quests.js"), "utf8");
const worldSource = fs.readFileSync(path.join(__dirname, "..", "world.js"), "utf8");
const learningSource = fs.readFileSync(path.join(__dirname, "..", "learning.js"), "utf8");
const context = vm.createContext({});
vm.runInContext(
  questsSource + "\n" + sideQuestSource + "\n" + worldSource + "\n" + learningSource +
  "\nglobalThis.testExports = { QuestSystem, TutorialWorld, LearningSystem, LEARNING_LESSONS, " +
  "KNOWLEDGE_CHECK_QUESTIONS, TUTORIAL_STEPS, QUIZ_POINTS_PER_QUESTION, TUTORIAL_COMPLETION_BONUS };",
  context
);
const {
  QuestSystem,
  TutorialWorld,
  LearningSystem,
  LEARNING_LESSONS,
  KNOWLEDGE_CHECK_QUESTIONS,
  TUTORIAL_STEPS,
  QUIZ_POINTS_PER_QUESTION,
  TUTORIAL_COMPLETION_BONUS
} = context.testExports;

test("defines 4 insider threat lessons, at least 5 knowledge check questions, and 6 tutorial steps", () => {
  assert.equal(LEARNING_LESSONS.length, 4);
  assert.ok(KNOWLEDGE_CHECK_QUESTIONS.length >= 5);
  assert.equal(TUTORIAL_STEPS.length, 6);

  for (const lesson of LEARNING_LESSONS) {
    assert.ok(lesson.title);
    assert.ok(Array.isArray(lesson.cards) && lesson.cards.length >= 2);
  }
  for (const q of KNOWLEDGE_CHECK_QUESTIONS) {
    assert.ok(q.question);
    assert.ok(Array.isArray(q.answers) && q.answers.length === 4);
    assert.ok(Number.isInteger(q.correct) && q.correct >= 0 && q.correct < 4);
    assert.ok(q.explanation);
    assert.equal(q.consequences.length, q.answers.length);
  }
});

test("lesson completion persists and tracks progress accurately", () => {
  const quests = new QuestSystem();
  const learning = new LearningSystem({}, quests);
  assert.equal(learning.allLessonsCompleted, false);
  assert.equal(learning.storyModeUnlocked, false);

  assert.equal(learning.completeLesson("lesson-1"), true);
  assert.equal(learning.completeLesson("lesson-1"), false);
  assert.equal(learning.completeLesson("unknown-lesson"), false);

  const restored = new LearningSystem(learning.saveState(), quests);
  assert.deepEqual(Array.from(restored.completedLessons), ["lesson-1"]);
  assert.equal(restored.allLessonsCompleted, false);

  for (const lesson of LEARNING_LESSONS) restored.completeLesson(lesson.id);
  assert.equal(restored.allLessonsCompleted, true);
  assert.equal(restored.storyModeUnlocked, false);
});

test("knowledge check validates answers, supports retries, and awards points only once per question", () => {
  const quests = new QuestSystem();
  const learning = new LearningSystem({}, quests);
  for (const lesson of LEARNING_LESSONS) learning.completeLesson(lesson.id);

  const firstQuestion = KNOWLEDGE_CHECK_QUESTIONS[0];
  const wrongIndex = (firstQuestion.correct + 1) % firstQuestion.answers.length;

  const wrongResult = learning.answerQuizQuestion(firstQuestion.id, wrongIndex);
  assert.equal(wrongResult.isCorrect, false);
  assert.equal(wrongResult.pointsAwarded, 0);
  assert.ok(wrongResult.explanation);
  assert.equal(quests.score, 0);
  assert.equal(learning.isQuestionAnswered(firstQuestion.id), false);

  const retryCorrect = learning.answerQuizQuestion(firstQuestion.id, firstQuestion.correct);
  assert.equal(retryCorrect.isCorrect, true);
  assert.equal(retryCorrect.pointsAwarded, QUIZ_POINTS_PER_QUESTION);
  assert.equal(quests.score, QUIZ_POINTS_PER_QUESTION);
  assert.equal(learning.isQuestionAnswered(firstQuestion.id), true);
  assert.equal(learning.quizFirstTryScore, 0);

  // Answering the same question again must not award repeated points
  const repeatAttempt = learning.answerQuizQuestion(firstQuestion.id, firstQuestion.correct);
  assert.equal(repeatAttempt.isCorrect, true);
  assert.equal(repeatAttempt.pointsAwarded, 0);
  assert.equal(quests.score, QUIZ_POINTS_PER_QUESTION);

  // Complete remaining questions on first try
  for (let i = 1; i < KNOWLEDGE_CHECK_QUESTIONS.length; i += 1) {
    const q = KNOWLEDGE_CHECK_QUESTIONS[i];
    const res = learning.answerQuizQuestion(q.id, q.correct);
    assert.equal(res.isCorrect, true);
    assert.equal(res.pointsAwarded, QUIZ_POINTS_PER_QUESTION);
  }

  assert.equal(learning.quizCompleted, true);
  assert.equal(learning.learningCenterCompleted, true);
  assert.equal(learning.quizFirstTryScore, KNOWLEDGE_CHECK_QUESTIONS.length - 1);
  const expectedQuizScore = KNOWLEDGE_CHECK_QUESTIONS.length * QUIZ_POINTS_PER_QUESTION;
  assert.equal(quests.score, expectedQuizScore);

  // Save/restore preserves quiz mastery and blocks duplicate rewards
  const restoredQuests = new QuestSystem(quests.saveState());
  const restoredLearning = new LearningSystem(learning.saveState(), restoredQuests);
  assert.equal(restoredLearning.quizCompleted, true);
  const afterReload = restoredLearning.answerQuizQuestion(firstQuestion.id, firstQuestion.correct);
  assert.equal(afterReload.pointsAwarded, 0);
  assert.equal(restoredQuests.score, expectedQuizScore);
});

test("story mode unlocks only after lessons, quiz, and tutorial are all completed", () => {
  const quests = new QuestSystem();
  const learningEvents = [];
  const learning = new LearningSystem({}, quests, event => learningEvents.push(event.type));

  for (const lesson of LEARNING_LESSONS) learning.completeLesson(lesson.id);
  for (const q of KNOWLEDGE_CHECK_QUESTIONS) learning.answerQuizQuestion(q.id, q.correct);
  assert.equal(learning.storyModeUnlocked, false);

  for (let i = 0; i < TUTORIAL_STEPS.length - 1; i += 1) {
    assert.equal(learning.completeTutorialStep(TUTORIAL_STEPS[i].id), true);
    assert.equal(learning.storyModeUnlocked, false);
  }

  const scoreBeforeFinish = quests.score;
  assert.equal(learning.completeTutorialStep(TUTORIAL_STEPS[TUTORIAL_STEPS.length - 1].id), true);
  assert.equal(learning.tutorialCompleted, true);
  assert.equal(learning.storyModeUnlocked, true);
  assert.equal(learningEvents.filter(type => type === "story-mode-unlocked").length, 1);
  assert.equal(quests.score, scoreBeforeFinish + TUTORIAL_COMPLETION_BONUS);

  // Replaying tutorial must not grant duplicate bonus points
  const replayResult = learning.finishTutorial();
  assert.equal(replayResult.bonusAwarded, 0);
  assert.equal(quests.score, scoreBeforeFinish + TUTORIAL_COMPLETION_BONUS);

  const restoredQuests = new QuestSystem(quests.saveState());
  const restoredLearning = new LearningSystem(learning.saveState(), restoredQuests);
  assert.equal(restoredLearning.storyModeUnlocked, true);
  assert.equal(restoredLearning.tutorialCompleted, true);
  assert.equal(restoredLearning.learningCenterCompleted, true);
});

test("a previously earned Story Mode unlock survives incomplete visible requirements", () => {
  const learning = new LearningSystem({ storyModeUnlocked: true }, new QuestSystem());
  assert.equal(learning.storyModeUnlocked, true);
  assert.equal(new LearningSystem(learning.saveState(), new QuestSystem()).storyModeUnlocked, true);
});

test("revisiting learning center does not overwrite existing story mission progress or security points", () => {
  const quests = new QuestSystem({
    missionSetVersion: 3,
    completedMissions: [1, 2],
    objectives: {
      "1": {
        "talk-team-leader": true,
        "talk-it-manager": true,
        "visit-open-office": true,
        "talk-regular-employee": true,
        "inspect-workstation-log": true,
        challengeComplete: true
      },
      "2": {
        "talk-daniel": true,
        "talk-hr-manager": true,
        "talk-endpoint-tech": true,
        "visit-it-department": true,
        "talk-network-admin": true,
        "inspect-usb-device": true,
        "review-access-report": true,
        challengeComplete: true
      }
    },
    score: 120,
    storyIntroSeen: true
  });

  const learning = new LearningSystem({}, quests);
  for (const lesson of LEARNING_LESSONS) learning.completeLesson(lesson.id);
  for (const q of KNOWLEDGE_CHECK_QUESTIONS) learning.answerQuizQuestion(q.id, q.correct);
  learning.finishTutorial();

  assert.deepEqual(Array.from(quests.completedMissions), [1, 2]);
  assert.equal(quests.currentChapter, 3);
  assert.equal(quests.storyIntroSeen, true);
  assert.equal(
    quests.score,
    120 + KNOWLEDGE_CHECK_QUESTIONS.length * QUIZ_POINTS_PER_QUESTION + TUTORIAL_COMPLETION_BONUS
  );
});

test("TutorialWorld builds a valid Training Wing with unobstructed spawn and Training Terminal", () => {
  const tutorialWorld = new TutorialWorld();
  assert.equal(tutorialWorld.rooms[0].name, "Training Wing");
  assert.ok(tutorialWorld.interactables.some(item => item.id === "training-terminal"));
  const spawnPlayer = {
    x: 7 * tutorialWorld.tileSize,
    y: 6 * tutorialWorld.tileSize,
    w: 30,
    h: 38
  };
  assert.equal(tutorialWorld.isBlocked(spawnPlayer), false);
});
