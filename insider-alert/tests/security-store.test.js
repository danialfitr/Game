const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "..", "shop.js"), "utf8");
const context = vm.createContext({});
vm.runInContext(source + "\nglobalThis.testExports = { SecurityStore, SHOP_CATALOG };", context);
const { SecurityStore, SHOP_CATALOG } = context.testExports;

function createStore(points, savedState = {}) {
  const store = Object.create(SecurityStore.prototype);
  const items = new Set();
  store.quests = {
    score: points,
    spendPoints(amount) {
      if (!Number.isInteger(amount) || amount < 0 || this.score < amount) return false;
      this.score -= amount;
      return true;
    }
  };
  store.inventory = {
    collect(id) {
      const alreadyOwned = items.has(id);
      items.add(id);
      return !alreadyOwned;
    },
    get ids() {
      return [...items];
    }
  };
  store.owned = new Set(["default-security-uniform", ...(savedState.ownedItemIds || [])]);
  store.equippedOutfitId = savedState.equippedOutfitId || "default-security-uniform";
  store.equippedAccessories = { ...(savedState.equippedAccessories || {}) };
  store.feedbackMessage = "";
  store.setFeedback = message => {
    store.feedbackMessage = message;
  };
  store.render = () => {};
  store.onChange = () => {};
  return store;
}

test("purchases deduct points and add an owned cosmetic to inventory exactly once", () => {
  const store = createStore(200);
  assert.equal(store.purchase("cyber-guardian-outfit"), true);
  assert.equal(store.quests.score, 50);
  assert.equal(store.owned.has("cyber-guardian-outfit"), true);
  assert.equal(store.inventory.ids.includes("cyber-guardian-outfit"), true);

  assert.equal(store.purchase("cyber-guardian-outfit"), false);
  assert.equal(store.quests.score, 50);
  assert.equal(store.inventory.ids.filter(id => id === "cyber-guardian-outfit").length, 1);
});

test("unaffordable and unknown purchases leave balance and ownership unchanged", () => {
  const store = createStore(100);
  assert.equal(store.purchase("investigator-outfit"), false);
  assert.equal(store.feedbackMessage, "NOT ENOUGH SECURITY POINTS!");
  assert.equal(store.quests.score, 100);
  assert.equal(store.owned.has("investigator-outfit"), false);
  assert.equal(store.inventory.ids.includes("investigator-outfit"), false);

  assert.equal(store.purchase("unlisted-item"), false);
  assert.equal(store.quests.score, 100);
});

test("outfits and accessories equip independently and accessory removal restores the slot", () => {
  const store = createStore(500, {
    ownedItemIds: ["cyber-guardian-outfit", "cyber-headset", "detective-glasses"],
    equippedOutfitId: "default-security-uniform"
  });
  assert.equal(store.equip("cyber-guardian-outfit"), true);
  assert.equal(store.getAppearance().shirtColor, "#183a57");
  assert.equal(store.equip("cyber-headset"), true);
  assert.equal(store.equip("detective-glasses"), true);
  assert.equal(store.getAppearance().accessories.head, "cyber-headset");
  assert.equal(store.getAppearance().accessories.eyewear, "detective-glasses");
  assert.equal(store.unequip("cyber-headset"), true);
  assert.equal(store.getAppearance().accessories.head, undefined);
  assert.equal(store.getAppearance().accessories.eyewear, "detective-glasses");
  assert.equal(store.unequip("cyber-guardian-outfit"), false);
});

test("shop save state preserves owned items and equipped appearance", () => {
  const store = createStore(400, {
    ownedItemIds: ["executive-security-outfit", "security-visor", "special-badge"],
    equippedOutfitId: "executive-security-outfit",
    equippedAccessories: { eyewear: "security-visor", badge: "special-badge" }
  });
  const saved = store.saveState();
  assert.equal(saved.ownedItemIds.includes("security-visor"), true);
  assert.equal(saved.equippedOutfitId, "executive-security-outfit");
  assert.deepEqual({ ...saved.equippedAccessories }, {
    eyewear: "security-visor",
    badge: "special-badge"
  });
  assert.equal(SHOP_CATALOG.length, 8);
});
