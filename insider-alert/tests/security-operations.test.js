const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "..", "quests.js"), "utf8");
const sideQuestSource = fs.readFileSync(path.join(__dirname, "..", "side-quests.js"), "utf8");
const context = vm.createContext({});
vm.runInContext(
  source + "\n" + sideQuestSource +
  "\nglobalThis.testExports = { QuestSystem, MISSION_DATA, EMERGENCY_CHALLENGE, " +
  "SideQuestSystem, SIDE_QUEST_DATA };",
  context
);
const {
  QuestSystem,
  MISSION_DATA,
  EMERGENCY_CHALLENGE,
  SideQuestSystem,
  SIDE_QUEST_DATA
} = context.testExports;

function correctAnswer(challenge) {
  if (challenge.mode === "access") return [...challenge.correctApprovals];
  if (challenge.mode === "sequence") return [...challenge.correctOrder];
  return challenge.correct;
}

function wrongAnswers(challenge) {
  if (challenge.mode === "access") {
    return [[], [0], [0, 1, 2], [0, 2, 2]];
  }
  if (challenge.mode === "sequence") {
    return [
      [...challenge.startOrder],
      [...challenge.correctOrder.slice(1), challenge.correctOrder[0]]
    ];
  }
  return challenge.answers
    .map((_, index) => index)
    .filter(index => index !== challenge.correct);
}

function completeObjectives(quests) {
  for (const objective of quests.activeMission.objectives) {
    assert.equal(quests.completeObjective(objective.id), true);
  }
}

function prepareMission(missionId) {
  const quests = new QuestSystem();
  while (quests.activeMission && quests.activeMission.id < missionId) {
    const challenge = quests.activeMission.challenge;
    completeObjectives(quests);
    assert.equal(quests.answerChallenge(correctAnswer(challenge)).isCorrect, true);
    assert.ok(quests.finishChallenge());
  }
  assert.equal(quests.activeMission.id, missionId);
  completeObjectives(quests);
  return quests;
}

test("defines five distinct security operations challenges with explicit answers", () => {
  assert.equal(MISSION_DATA.length, 5);
  assert.deepEqual(
    Array.from(MISSION_DATA, mission => mission.challenge.mode),
    ["investigation", "usb", "access", "sequence", "ethics"]
  );
  for (const mission of MISSION_DATA) {
    const challenge = mission.challenge;
    assert.ok(challenge.explanation);
    if (challenge.mode === "access") {
      assert.ok(Array.isArray(challenge.correctApprovals));
      assert.ok(challenge.incorrectExplanation);
    } else if (challenge.mode === "sequence") {
      assert.ok(Array.isArray(challenge.correctOrder));
      assert.ok(challenge.incorrectExplanation);
    } else {
      assert.ok(Number.isInteger(challenge.correct));
      assert.ok(challenge.consequences.length === challenge.answers.length);
      assert.equal(challenge.consequences[challenge.correct], "");
    }
  }
});

for (const mission of MISSION_DATA) {
  test(`mission ${mission.id} rejects incorrect answers and rewards only one correct completion`, () => {
    const quests = prepareMission(mission.id);
    const initialScore = quests.score;

    for (const answer of wrongAnswers(mission.challenge)) {
      const result = quests.answerChallenge(answer);
      assert.equal(result.isCorrect, false);
      assert.ok(result.explanation);
      assert.equal(quests.score, initialScore);
      assert.equal(quests.missionProgress(mission.id).challengeComplete, false);
      assert.equal(quests.completedMissions.includes(mission.id), false);
      assert.equal(quests.finishChallenge(), null);
      assert.equal(quests.canStartChallenge(), true);
    }

    const afterWrongSave = new QuestSystem(quests.saveState());
    assert.equal(afterWrongSave.canStartChallenge(), true);
    assert.equal(afterWrongSave.score, initialScore);

    const correct = correctAnswer(mission.challenge);
    assert.equal(afterWrongSave.answerChallenge(correct).isCorrect, true);
    assert.equal(afterWrongSave.score, initialScore);
    assert.equal(afterWrongSave.missionProgress(mission.id).challengeComplete, false);

    const answerSave = new QuestSystem(afterWrongSave.saveState());
    assert.equal(answerSave.canStartChallenge(), true);
    assert.equal(answerSave.score, initialScore);
    assert.equal(answerSave.answerChallenge(correct).isCorrect, true);
    assert.equal(answerSave.answerChallenge(correct), null);

    const completion = answerSave.finishChallenge();
    assert.equal(completion.mission.id, mission.id);
    assert.equal(answerSave.score, initialScore + 35);
    assert.equal(answerSave.missionProgress(mission.id).challengeComplete, true);
    assert.equal(answerSave.finishChallenge(), null);
    assert.equal(answerSave.score, initialScore + 35);
    assert.equal(answerSave.answerChallenge(correct), null);

    const loadedCompletedSave = new QuestSystem(answerSave.saveState());
    assert.equal(loadedCompletedSave.completedMissions.includes(mission.id), true);
    assert.equal(loadedCompletedSave.score, initialScore + 35);
  });
}

test("mission completion remains blocked until objectives and a correct decision are complete", () => {
  const quests = new QuestSystem();
  assert.equal(quests.canStartChallenge(), false);
  assert.equal(quests.answerChallenge(1), null);
  assert.equal(quests.finishChallenge(), null);
  assert.equal(quests.score, 0);

  completeObjectives(quests);
  assert.equal(quests.answerChallenge(0).isCorrect, false);
  assert.equal(quests.finishChallenge(), null);
  assert.deepEqual(Array.from(quests.completedMissions), []);
  assert.equal(quests.score, 0);

  quests.pendingDecision = { missionId: 1, isCorrect: false };
  assert.equal(quests.finishChallenge(), null);
  assert.equal(quests.missionProgress(1).challengeComplete, false);
  assert.equal(quests.score, 0);
});

test("Security Points cannot be overspent or spent using invalid amounts", () => {
  const quests = new QuestSystem({ missionSetVersion: 2, score: 200 });
  assert.equal(quests.spendPoints(150), true);
  assert.equal(quests.score, 50);
  assert.equal(quests.spendPoints(51), false);
  assert.equal(quests.spendPoints(-1), false);
  assert.equal(quests.spendPoints(1.5), false);
  assert.equal(quests.score, 50);
});

test("side quests define six optional activities with a maximum reward of 220 SP", () => {
  assert.equal(SIDE_QUEST_DATA.length, 6);
  assert.equal(
    Array.from(SIDE_QUEST_DATA, quest => quest.reward).reduce((sum, reward) => sum + reward, 0),
    220
  );
  assert.deepEqual(
    Array.from(SIDE_QUEST_DATA, quest => quest.id),
    [
      "clean-desk-policy",
      "phishing-detective",
      "lost-access-card",
      "password-awareness",
      "backup-verification",
      "confidentiality-reminder"
    ]
  );
});

function answerForSideQuestStep(step) {
  return step.mode === "sequence" ? [...step.correctOrder] : step.correct;
}

function wrongAnswerForSideQuestStep(step) {
  if (step.mode === "sequence") return [...step.correctOrder].reverse();
  return (step.correct + 1) % step.answers.length;
}

for (const quest of SIDE_QUEST_DATA) {
  test(`${quest.title} validates answers, awards once, and restores progress`, () => {
    let quests = new QuestSystem();
    let sideQuests = new SideQuestSystem({}, quests);
    const initialScore = quests.score;

    assert.equal(sideQuests.getStatus(quest.id), "undiscovered");
    assert.equal(sideQuests.start(quest.id), false);
    assert.equal(sideQuests.discover(quest.id), true);
    assert.equal(sideQuests.getStatus(quest.id), "available");
    assert.equal(sideQuests.start(quest.id), true);

    const firstStep = quest.steps[0];
    if (firstStep.interactionObjectId) {
      assert.equal(sideQuests.answer(quest.id, answerForSideQuestStep(firstStep)), null);
      assert.equal(sideQuests.inspect(quest.id, firstStep.interactionObjectId), true);
    }
    const incorrect = sideQuests.answer(quest.id, wrongAnswerForSideQuestStep(firstStep));
    assert.equal(incorrect.isCorrect, false);
    assert.ok(incorrect.explanation);
    assert.equal(incorrect.reward, 0);
    assert.equal(quests.score, initialScore);
    assert.equal(sideQuests.getProgress(quest.id).stepIndex, 0);

    let save = {
      ...quests.saveState(),
      sideQuests: sideQuests.saveState()
    };
    quests = new QuestSystem(save);
    sideQuests = new SideQuestSystem(save.sideQuests, quests);
    assert.equal(sideQuests.getStatus(quest.id), "active");

    for (let index = 0; index < quest.steps.length; index += 1) {
      const step = quest.steps[index];
      if (step.interactionObjectId &&
          !sideQuests.getProgress(quest.id).currentStepInspected) {
        assert.equal(sideQuests.inspect(quest.id, step.interactionObjectId), true);
      }
      const result = sideQuests.answer(quest.id, answerForSideQuestStep(step));
      assert.equal(result.isCorrect, true);
      assert.ok(result.explanation);
      assert.equal(result.completed, index === quest.steps.length - 1);
      if (index < quest.steps.length - 1) {
        assert.equal(quests.score, initialScore);
        save = {
          ...quests.saveState(),
          sideQuests: sideQuests.saveState()
        };
        quests = new QuestSystem(save);
        sideQuests = new SideQuestSystem(save.sideQuests, quests);
        assert.equal(sideQuests.getProgress(quest.id).stepIndex, index + 1);
      }
    }

    assert.equal(sideQuests.getStatus(quest.id), "completed");
    assert.equal(quests.score, initialScore + quest.reward);
    assert.equal(quests.hasSideQuestReward(quest.id), true);
    assert.equal(quests.awardSideQuestReward(quest.id), false);
    assert.equal(sideQuests.answer(quest.id, answerForSideQuestStep(firstStep)), null);

    save = { ...quests.saveState(), sideQuests: sideQuests.saveState() };
    quests = new QuestSystem(save);
    sideQuests = new SideQuestSystem(save.sideQuests, quests);
    assert.equal(quests.score, initialScore + quest.reward);
    assert.equal(sideQuests.getStatus(quest.id), "completed");
    assert.equal(quests.awardSideQuestReward(quest.id), false);
  });
}

test("abandoning an active side quest resets its unearned objective progress", () => {
  const quests = new QuestSystem();
  const sideQuests = new SideQuestSystem({}, quests);
  const quest = SIDE_QUEST_DATA.find(item => item.id === "clean-desk-policy");
  sideQuests.discover(quest.id);
  sideQuests.start(quest.id);
  assert.equal(sideQuests.inspect(quest.id, quest.steps[0].interactionObjectId), true);
  assert.equal(sideQuests.answer(quest.id, answerForSideQuestStep(quest.steps[0])).isCorrect, true);
  assert.equal(sideQuests.abandon(quest.id), true);
  assert.equal(sideQuests.getStatus(quest.id), "available");
  assert.equal(sideQuests.getProgress(quest.id).stepIndex, 0);
  assert.equal(quests.score, 0);
});

test("Security Points above the former cap survive save restoration", () => {
  const quests = new QuestSystem({ missionSetVersion: 2, score: 405 });
  assert.equal(quests.score, 405);
  assert.equal(new QuestSystem(quests.saveState()).score, 405);
});

test("emergency challenge retries wrong answers and awards its score once after a correct answer", () => {
  const quests = prepareMission(3);
  assert.equal(quests.triggerEmergency(), true);
  assert.equal(quests.acknowledgeEmergency(), true);
  const initialScore = quests.score;

  for (const answer of EMERGENCY_CHALLENGE.answers
    .map((_, index) => index)
    .filter(index => index !== EMERGENCY_CHALLENGE.correct)) {
    const result = quests.answerEmergencyChallenge(answer);
    assert.equal(result.isCorrect, false);
    assert.ok(result.explanation);
    assert.equal(quests.emergencyStage, "investigate");
    assert.equal(quests.finishEmergencyDecision(), false);
    assert.equal(quests.score, initialScore);
  }

  const loadedAfterWrong = new QuestSystem(quests.saveState());
  assert.equal(loadedAfterWrong.emergencyStage, "investigate");
  assert.equal(loadedAfterWrong.answerEmergencyChallenge(EMERGENCY_CHALLENGE.correct).isCorrect, true);
  assert.equal(loadedAfterWrong.score, initialScore);
  assert.equal(loadedAfterWrong.finishEmergencyDecision(), true);
  assert.equal(loadedAfterWrong.score, initialScore + 10);
  assert.equal(loadedAfterWrong.finishEmergencyDecision(), false);
  assert.equal(loadedAfterWrong.score, initialScore + 10);

  const loadedCompleted = new QuestSystem(loadedAfterWrong.saveState());
  assert.equal(loadedCompleted.emergencyStage, "complete");
  assert.equal(loadedCompleted.score, initialScore + 10);
  assert.equal(loadedCompleted.answerEmergencyChallenge(EMERGENCY_CHALLENGE.correct), null);
});

test("legacy four-mission saves migrate without losing completed progress", () => {
  const legacyObjectives = {
    "1": {
      "talk-it-manager": true,
      "visit-open-office": true,
      "investigate-usb": true,
      challengeComplete: true
    },
    "2": {
      "talk-network-admin": true,
      "visit-it-department": true,
      "review-access-report": true,
      challengeComplete: true
    },
    "3": {
      "visit-security-office": true,
      "talk-security-officer": true,
      "review-incident-evidence": true,
      challengeComplete: true
    },
    "4": {
      "visit-meeting-room": true,
      "talk-hr-manager": true,
      "review-security-policy": true,
      challengeComplete: true
    }
  };
  const quests = new QuestSystem({
    completedMissions: [1, 2, 3, 4],
    objectives: legacyObjectives,
    achievements: ["Security Defender"],
    score: 120
  });
  assert.deepEqual(Array.from(quests.completedMissions), [1, 2, 3, 4, 5]);
  assert.equal(quests.activeMission, null);
  assert.equal(quests.score, 120);
  assert.equal(quests.overallProgressPercent, 100);
});
