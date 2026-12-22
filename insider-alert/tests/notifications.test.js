const assert = require("node:assert/strict");
const test = require("node:test");
const { NotificationManager } = require("../notifications.js");

test("NotificationManager caps visible items at 3 and queues overflow", () => {
  const manager = new NotificationManager(null, { maxVisible: 3, useTimers: false });
  const id1 = manager.push({ message: "First alert", type: "info", duration: 1000 });
  const id2 = manager.push({ message: "Second alert", type: "success", duration: 2000 });
  const id3 = manager.push({ message: "Third alert", type: "warning", duration: 2500 });
  const id4 = manager.push({ message: "Fourth alert", type: "danger", duration: 1500 });

  assert.ok(id1 && id2 && id3 && id4);
  assert.equal(manager.visible.length, 3);
  assert.equal(manager.queue.length, 1);
  assert.equal(manager.queue[0].message, "Fourth alert");

  // Advancing 1000ms expires First alert and promotes Fourth alert
  manager.tick(1000);
  assert.equal(manager.visible.length, 3);
  assert.equal(manager.queue.length, 0);
  assert.ok(manager.visible.some(item => item.message === "Fourth alert"));
});

test("NotificationManager normalizes types, deduplicates, and clears", () => {
  const manager = new NotificationManager(null, { useTimers: false });
  const idA = manager.push("Duplicate message", { type: "unknown-type" });
  const idB = manager.push("Duplicate message", { type: "info" });
  assert.equal(idA, idB);
  assert.equal(manager.visible[0].type, "info");

  manager.clear();
  assert.equal(manager.visible.length, 0);
  assert.equal(manager.queue.length, 0);
});
