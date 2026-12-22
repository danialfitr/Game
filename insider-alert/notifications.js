/**
 * Unified Notification Manager for INSIDER ALERT.
 * Queued, max 3 visible, animated in/out, color-coded (info/success/warning/danger).
 */
const NOTIFICATION_ICONS = Object.freeze({
  info: "ℹ",
  success: "✓",
  warning: "!",
  danger: "⚠"
});

class NotificationManager {
  constructor(container = null, options = {}) {
    this.container = container;
    this.maxVisible = Number.isInteger(options.maxVisible) && options.maxVisible > 0
      ? options.maxVisible
      : 3;
    this.defaultDuration = Number.isFinite(options.defaultDuration)
      ? options.defaultDuration
      : 2800;
    this.useTimers = options.useTimers !== false && typeof window !== "undefined";
    this.visible = [];
    this.queue = [];
    this.nextId = 1;
    this.timers = new Map();
  }

  normalizeType(type) {
    return ["info", "success", "warning", "danger"].includes(type) ? type : "info";
  }

  push(input, maybeOptions = {}) {
    const payload = typeof input === "string"
      ? { message: input, ...maybeOptions }
      : { ...(input || {}) };
    const message = String(payload.message || "").trim();
    if (!message) return null;

    const type = this.normalizeType(payload.type);
    const duration = Number.isFinite(payload.duration) && payload.duration > 0
      ? payload.duration
      : this.defaultDuration;
    const icon = payload.icon !== undefined ? payload.icon : NOTIFICATION_ICONS[type];

    // Deduplicate identical message currently visible or queued
    const duplicate = this.visible.find(n => n.message === message && n.type === type) ||
      this.queue.find(n => n.message === message && n.type === type);
    if (duplicate) return duplicate.id;

    const item = {
      id: this.nextId++,
      message,
      type,
      icon,
      duration,
      remaining: duration,
      leaving: false
    };

    if (this.visible.length < this.maxVisible) {
      this.activate(item);
    } else {
      this.queue.push(item);
    }
    return item.id;
  }

  activate(item) {
    this.visible.push(item);
    this.render();
    if (this.useTimers) {
      const timer = window.setTimeout(() => {
        this.dismiss(item.id);
      }, item.duration);
      this.timers.set(item.id, timer);
    }
  }

  dismiss(id) {
    const timer = this.timers.get(id);
    if (timer !== undefined && typeof window !== "undefined") {
      window.clearTimeout(timer);
      this.timers.delete(id);
    }
    const index = this.visible.findIndex(item => item.id === id);
    if (index === -1) return false;

    this.visible.splice(index, 1);
    while (this.visible.length < this.maxVisible && this.queue.length > 0) {
      const next = this.queue.shift();
      this.activate(next);
      return true;
    }
    this.render();
    return true;
  }

  /**
   * Deterministic time advance for unit tests or frame-driven environments.
   */
  tick(ms) {
    if (!Number.isFinite(ms) || ms <= 0) return;
    const expired = [];
    for (const item of this.visible) {
      item.remaining -= ms;
      if (item.remaining <= 0) {
        expired.push(item.id);
      }
    }
    for (const id of expired) {
      this.dismiss(id);
    }
  }

  clear() {
    if (typeof window !== "undefined") {
      for (const timer of this.timers.values()) {
        window.clearTimeout(timer);
      }
    }
    this.timers.clear();
    this.visible = [];
    this.queue = [];
    this.render();
  }

  render() {
    if (!this.container || typeof document === "undefined") return;
    this.container.replaceChildren();
    for (const item of this.visible) {
      const el = document.createElement("div");
      el.className = "notification-item notification--" + item.type;
      el.dataset.notificationId = String(item.id);

      if (item.icon) {
        const iconSpan = document.createElement("span");
        iconSpan.className = "notification-icon";
        iconSpan.setAttribute("aria-hidden", "true");
        iconSpan.textContent = item.icon;
        el.appendChild(iconSpan);
      }

      const textSpan = document.createElement("span");
      textSpan.className = "notification-text";
      textSpan.textContent = item.message;
      el.appendChild(textSpan);

      this.container.appendChild(el);
    }
  }
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { NotificationManager, NOTIFICATION_ICONS };
}
