const assert = require("node:assert/strict");
const test = require("node:test");
const { ContextualTutorial } = require("../tutorial.js");

test("ContextualTutorial uses safe defaults when loading old saves without tutorial data", () => {
  const fromNull = new ContextualTutorial(null);
  assert.equal(fromNull.skipped, false);
  assert.equal(fromNull.isDone(), false);
  assert.equal(fromNull.getRelevantHint({}).id, "move");

  const fromEmpty = new ContextualTutorial({});
  assert.equal(fromEmpty.skipped, false);
  assert.equal(fromEmpty.learned.move, false);
});

test("ContextualTutorial persists learned hints and never repeats completed hints", () => {
  const tutorial = new ContextualTutorial();
  assert.equal(tutorial.getRelevantHint({ nearInteractable: true }).id, "move");
  assert.equal(tutorial.markLearned("move"), true);
  assert.equal(tutorial.markLearned("move"), false);

  // Now interact hint appears only when near an interactable
  assert.equal(tutorial.getRelevantHint({ nearInteractable: false }), null);
  assert.equal(tutorial.getRelevantHint({ nearInteractable: true }).id, "interact");

  tutorial.markLearned("interact");
  const saved = tutorial.saveState();
  const restored = new ContextualTutorial(saved);
  assert.equal(restored.learned.move, true);
  assert.equal(restored.learned.interact, true);
  assert.equal(restored.getRelevantHint({ nearInteractable: true }), null);
});

test("ContextualTutorial skipAll suppresses all hints and persists", () => {
  const tutorial = new ContextualTutorial();
  assert.equal(tutorial.skipAll(), true);
  assert.equal(tutorial.isDone(), true);
  assert.equal(tutorial.getRelevantHint({ nearInteractable: true }), null);

  const restored = new ContextualTutorial(tutorial.saveState());
  assert.equal(restored.skipped, true);
  assert.equal(restored.getRelevantHint({ nearInteractable: true }), null);
});
