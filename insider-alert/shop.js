const _SHOP_THEME_COLORS = typeof THEME !== "undefined" ? THEME.colors : {
  bg0: "#050b12", bg1: "#07111f", bg2: "#0a1c2b", bg3: "#10263a", bg4: "#153251", bg5: "#1e3d5a",
  text1: "#edf7ff", text2: "#c7dce5", text3: "#a9bdc7",
  accentPrimary: "#54d6c5", accentBright: "#8de9ff", accentLime: "#c8ec64", accentTealDim: "#1d4a48",
  info: "#79d7ff", infoDim: "#315d78", warning: "#ffd34e", danger: "#ff8c76", dangerBg: "#472b32",
  purple: "#d0a4ff", purpleBg: "#34254b"
};

const SHOP_CATEGORIES = [
  { id: "uniforms", label: "UNIFORMS & COSTUMES" },
  { id: "head", label: "HEAD ACCESSORIES" },
  { id: "eyewear", label: "GLASSES & VISORS" },
  { id: "special", label: "SPECIAL OUTFITS" },
  { id: "customize", label: "CHARACTER CUSTOMIZATION" }
];

const SHOP_CATALOG = [
  {
    id: "default-security-uniform",
    name: "Default Security Officer Uniform",
    description: "The trusted standard-issue uniform.",
    category: "uniforms",
    slot: "outfit",
    price: 0,
    shirtColor: _SHOP_THEME_COLORS.infoDim,
    accentColor: _SHOP_THEME_COLORS.accentPrimary
  },
  {
    id: "cyber-guardian-outfit",
    name: "Cyber Guardian Outfit",
    description: "A deep-navy uniform with bright cyber-defense trim.",
    category: "uniforms",
    slot: "outfit",
    price: 150,
    featuredIn: "special",
    shirtColor: "#183a57",
    accentColor: _SHOP_THEME_COLORS.accentPrimary,
    trimColor: _SHOP_THEME_COLORS.accentBright
  },
  {
    id: "investigator-outfit",
    name: "Investigator Outfit",
    description: "A field-ready coat for careful, evidence-led reviews.",
    category: "uniforms",
    slot: "outfit",
    price: 250,
    shirtColor: "#67513a",
    accentColor: "#e2bc73",
    trimColor: "#c89155"
  },
  {
    id: "executive-security-outfit",
    name: "Executive Security Outfit",
    description: "A formal uniform with polished gold detailing.",
    category: "uniforms",
    slot: "outfit",
    price: 350,
    featuredIn: "special",
    shirtColor: "#293047",
    accentColor: "#e7c86a",
    trimColor: _SHOP_THEME_COLORS.accentBright
  },
  {
    id: "cyber-headset",
    name: "Cyber Headset",
    description: "A cyan-accented communications headset.",
    category: "head",
    slot: "head",
    price: 80,
    accessoryColor: _SHOP_THEME_COLORS.accentPrimary
  },
  {
    id: "security-visor",
    name: "Security Visor",
    description: "A compact translucent visor for a high-tech look.",
    category: "eyewear",
    slot: "eyewear",
    price: 120,
    accessoryColor: _SHOP_THEME_COLORS.accentBright
  },
  {
    id: "detective-glasses",
    name: "Detective Glasses",
    description: "Pixel-art frames for a detail-focused investigator.",
    category: "eyewear",
    slot: "eyewear",
    price: 100,
    accessoryColor: _SHOP_THEME_COLORS.warning
  },
  {
    id: "special-badge",
    name: "Special Badge",
    description: "A bright enamel badge to mark trusted service.",
    category: "special",
    slot: "badge",
    price: 180,
    accessoryColor: _SHOP_THEME_COLORS.accentLime
  }
];

class SecurityStore {
  constructor(savedState, quests, inventory, onChange = () => {}) {
    this.quests = quests;
    this.inventory = inventory;
    this.onChange = onChange;
    this.owned = new Set(["default-security-uniform"]);
    if (savedState && Array.isArray(savedState.ownedItemIds)) {
      for (const id of savedState.ownedItemIds) {
        if (SHOP_CATALOG.some(item => item.id === id)) this.owned.add(id);
      }
    }

    this.equippedOutfitId = this.owned.has(savedState && savedState.equippedOutfitId)
      ? savedState.equippedOutfitId
      : "default-security-uniform";
    this.equippedAccessories = {};
    const savedAccessories = savedState && savedState.equippedAccessories;
    if (savedAccessories && typeof savedAccessories === "object" &&
        !Array.isArray(savedAccessories)) {
      for (const [slot, id] of Object.entries(savedAccessories)) {
        const item = SHOP_CATALOG.find(entry => entry.id === id);
        if (item && item.slot === slot && slot !== "outfit" && this.owned.has(id)) {
          this.equippedAccessories[slot] = id;
        }
      }
    }

    this.activeCategory = "uniforms";
    this.panel = document.getElementById("shop-panel");
    this.balance = document.getElementById("shop-balance");
    this.tabs = document.getElementById("shop-categories");
    this.items = document.getElementById("shop-items");
    this.preview = document.getElementById("shop-character-preview");
    this.previewCaption = document.getElementById("shop-preview-caption");
    this.feedback = document.getElementById("shop-feedback");
    document.getElementById("shop-close-button").addEventListener("click", () => this.close());
    this.render();
  }

  get isOpen() {
    return !this.panel.classList.contains("hidden");
  }

  getAppearance() {
    const outfit = SHOP_CATALOG.find(item => item.id === this.equippedOutfitId);
    return {
      outfitId: this.equippedOutfitId,
      shirtColor: outfit.shirtColor,
      accentColor: outfit.accentColor,
      trimColor: outfit.trimColor,
      accessories: { ...this.equippedAccessories }
    };
  }

  appearanceWith(item) {
    const appearance = this.getAppearance();
    if (item.slot === "outfit") {
      const outfit = item;
      appearance.outfitId = outfit.id;
      appearance.shirtColor = outfit.shirtColor;
      appearance.accentColor = outfit.accentColor;
      appearance.trimColor = outfit.trimColor;
    } else {
      appearance.accessories[item.slot] = item.id;
    }
    return appearance;
  }

  isEquipped(item) {
    return item.slot === "outfit"
      ? this.equippedOutfitId === item.id
      : this.equippedAccessories[item.slot] === item.id;
  }

  open() {
    this.render();
    this.panel.classList.remove("hidden");
  }

  close() {
    const wasOpen = this.isOpen;
    this.panel.classList.add("hidden");
    if (wasOpen) this.onChange({ type: "close" });
  }

  purchase(itemId) {
    const item = SHOP_CATALOG.find(entry => entry.id === itemId);
    if (!item || this.owned.has(item.id)) {
      this.setFeedback(item && this.owned.has(item.id)
        ? "ITEM ALREADY OWNED."
        : "ITEM NOT FOUND.", false);
      return false;
    }
    if (!this.quests.spendPoints(item.price)) {
      this.setFeedback("NOT ENOUGH SECURITY POINTS!", false);
      return false;
    }

    this.owned.add(item.id);
    this.inventory.collect(item.id);
    this.setFeedback(item.name + " PURCHASED.", true);
    this.onChange({ type: "purchase", item });
    this.render();
    return true;
  }

  equip(itemId) {
    const item = SHOP_CATALOG.find(entry => entry.id === itemId);
    if (!item || !this.owned.has(item.id)) return false;
    if (item.slot === "outfit") this.equippedOutfitId = item.id;
    else this.equippedAccessories[item.slot] = item.id;
    this.setFeedback(item.name + " EQUIPPED.", true);
    this.onChange({ type: "equipment-changed", item });
    this.render();
    return true;
  }

  unequip(itemId) {
    const item = SHOP_CATALOG.find(entry => entry.id === itemId);
    if (!item || item.slot === "outfit" ||
        this.equippedAccessories[item.slot] !== item.id) return false;
    delete this.equippedAccessories[item.slot];
    this.setFeedback(item.name + " REMOVED.", true);
    this.onChange({ type: "equipment-changed", item });
    this.render();
    return true;
  }

  saveState() {
    return {
      ownedItemIds: [...this.owned],
      equippedOutfitId: this.equippedOutfitId,
      equippedAccessories: { ...this.equippedAccessories }
    };
  }

  setFeedback(message, success) {
    this.feedback.textContent = message;
    this.feedback.classList.toggle("success", success);
    this.feedback.classList.toggle("error", !success);
  }

  render() {
    this.balance.textContent = "SECURITY POINTS: " + this.quests.score;
    this.tabs.replaceChildren();
    SHOP_CATEGORIES.forEach(category => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "shop-tab" +
        (this.activeCategory === category.id ? " active" : "");
      button.textContent = category.label;
      button.setAttribute("aria-pressed", String(this.activeCategory === category.id));
      button.addEventListener("click", () => {
        this.activeCategory = category.id;
        this.render();
      });
      this.tabs.appendChild(button);
    });

    this.drawPreview(this.getAppearance());
    const outfit = SHOP_CATALOG.find(item => item.id === this.equippedOutfitId);
    const accessories = Object.values(this.equippedAccessories)
      .map(id => SHOP_CATALOG.find(item => item.id === id).name);
    this.previewCaption.textContent = "EQUIPPED: " + outfit.name +
      (accessories.length ? " · " + accessories.join(" · ") : "");

    this.items.replaceChildren();
    if (this.activeCategory === "customize") {
      const intro = document.createElement("p");
      intro.className = "shop-category-intro";
      intro.textContent = "Select an owned item to equip it, or remove an equipped accessory.";
      this.items.appendChild(intro);
    }
    const catalog = SHOP_CATALOG.filter(item => this.activeCategory === "customize"
      ? this.owned.has(item.id)
      : item.category === this.activeCategory || item.featuredIn === this.activeCategory);
    catalog.forEach(item => this.renderItem(item));
  }

  renderItem(item) {
    const card = document.createElement("article");
    card.className = "shop-item";
    const preview = document.createElement("canvas");
    preview.className = "shop-item-preview";
    preview.width = 84;
    preview.height = 96;
    preview.setAttribute("aria-label", item.name + " pixel-art preview");
    this.drawPreview(this.appearanceWith(item), preview);

    const details = document.createElement("div");
    details.className = "shop-item-details";
    const title = document.createElement("h3");
    title.textContent = item.name;
    const description = document.createElement("p");
    description.textContent = item.description;
    const price = document.createElement("p");
    price.className = "shop-item-price";
    price.textContent = item.price === 0 ? "FREE" : item.price + " SECURITY POINTS";
    details.append(title, description, price);

    const actions = document.createElement("div");
    actions.className = "shop-item-actions";
    const status = document.createElement("span");
    status.className = "shop-owned-status";
    const owned = this.owned.has(item.id);
    status.textContent = !owned ? "NOT OWNED" : this.isEquipped(item) ? "EQUIPPED" : "OWNED";
    actions.appendChild(status);
    if (!owned) {
      const purchase = document.createElement("button");
      purchase.type = "button";
      purchase.className = "shop-action-button";
      purchase.textContent = item.price === 0 ? "GET FREE ITEM" : "PURCHASE";
      purchase.addEventListener("click", () => this.purchase(item.id));
      actions.appendChild(purchase);
    } else if (item.slot !== "outfit" && this.isEquipped(item)) {
      const unequip = document.createElement("button");
      unequip.type = "button";
      unequip.className = "shop-action-button secondary";
      unequip.textContent = "UNEQUIP";
      unequip.addEventListener("click", () => this.unequip(item.id));
      actions.appendChild(unequip);
    } else if (!this.isEquipped(item)) {
      const equip = document.createElement("button");
      equip.type = "button";
      equip.className = "shop-action-button";
      equip.textContent = "EQUIP";
      equip.addEventListener("click", () => this.equip(item.id));
      actions.appendChild(equip);
    }
    card.append(preview, details, actions);
    this.items.appendChild(card);
  }

  drawPreview(appearance, canvas = this.preview) {
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = false;
    ctx.save();
    ctx.translate(12, 8);
    ctx.scale(2, 2);
    const previewPlayer = new Player(0, 0);
    previewPlayer.appearance = appearance;
    previewPlayer.draw(ctx, { x: 0, y: 0 });
    ctx.restore();
  }
}
