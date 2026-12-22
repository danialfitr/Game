/**
 * Procedural animated pixel-art background for the Main Menu.
 * Renders a SecureTech office skyline with blinking monitors and subtle code rain.
 * Uses pre-allocated columns and delta-time; respects reduced motion.
 */
const _MENU_FX_COLORS = typeof THEME !== "undefined" ? THEME.colors : {
  bg0: "#050b12",
  bg1: "#07111f",
  bg2: "#0a1c2b",
  bg3: "#10263a",
  bg4: "#153251",
  accentPrimary: "#54d6c5",
  accentBright: "#8de9ff",
  accentLime: "#c8ec64",
  infoDim: "#315d78"
};

class MenuBackgroundFX {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas ? canvas.getContext("2d", { alpha: false }) : null;
    this.active = false;
    this.rafId = null;
    this.lastTime = 0;
    this.elapsed = 0;
    this.width = 960;
    this.height = 540;
    this.columns = [];
    this.buildings = [
      { x: 0.03, w: 0.11, h: 0.44, monitors: 4 },
      { x: 0.15, w: 0.13, h: 0.60, monitors: 6 },
      { x: 0.29, w: 0.10, h: 0.38, monitors: 3 },
      { x: 0.62, w: 0.12, h: 0.52, monitors: 5 },
      { x: 0.75, w: 0.11, h: 0.64, monitors: 6 },
      { x: 0.87, w: 0.10, h: 0.42, monitors: 4 }
    ];
    this.glyphs = ["0", "1", "A", "F", "7", "9", "C", "E"];
    this.initColumns();
  }

  initColumns() {
    this.columns.length = 0;
    const count = 32;
    for (let i = 0; i < count; i++) {
      this.columns.push({
        xRatio: (i + 0.5) / count,
        y: (i * 53) % 540,
        speed: 28 + (i % 5) * 11,
        length: 4 + (i % 4),
        seed: i * 7
      });
    }
  }

  isReducedMotion() {
    if (document.body && document.body.classList.contains("reduced-motion")) return true;
    return typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  resize() {
    if (!this.canvas || !this.ctx) return;
    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(320, Math.round(rect.width || 960));
    const h = Math.max(200, Math.round(rect.height || 540));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    this.width = w;
    this.height = h;
    this.ctx.imageSmoothingEnabled = false;
  }

  start() {
    if (!this.canvas || !this.ctx || this.active) return;
    this.active = true;
    this.resize();
    this.lastTime = performance.now();
    this.drawFrame(0);
    if (!this.isReducedMotion()) {
      this.rafId = requestAnimationFrame(t => this.loop(t));
    }
  }

  stop() {
    this.active = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  loop(time) {
    this.rafId = null;
    if (!this.active) return;
    if (document.hidden) {
      this.rafId = requestAnimationFrame(t => this.loop(t));
      return;
    }
    const dt = Math.min((time - this.lastTime) / 1000 || 0, 0.05);
    this.lastTime = time;
    if (!this.isReducedMotion()) {
      this.elapsed += dt;
      this.update(dt);
    }
    this.drawFrame(dt);
    if (this.active && !this.isReducedMotion()) {
      this.rafId = requestAnimationFrame(t => this.loop(t));
    }
  }

  update(dt) {
    const h = this.height;
    for (let i = 0; i < this.columns.length; i++) {
      const col = this.columns[i];
      col.y += col.speed * dt;
      if (col.y - col.length * 16 > h) {
        col.y = -16;
      }
    }
  }

  drawFrame() {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    if (!ctx) return;

    // Sky / backdrop
    ctx.fillStyle = _MENU_FX_COLORS.bg0;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = _MENU_FX_COLORS.bg1;
    ctx.fillRect(0, Math.floor(h * 0.25), w, Math.ceil(h * 0.75));

    // Subtle code rain
    ctx.font = "bold 14px Courier New, monospace";
    ctx.textAlign = "center";
    for (let i = 0; i < this.columns.length; i++) {
      const col = this.columns[i];
      const cx = Math.floor(col.xRatio * w);
      for (let j = 0; j < col.length; j++) {
        const cy = Math.floor(col.y - j * 18);
        if (cy < -16 || cy > h + 16) continue;
        const glyph = this.glyphs[(col.seed + j + Math.floor(this.elapsed * 2)) % this.glyphs.length];
        ctx.fillStyle = j === 0 ? _MENU_FX_COLORS.accentBright : _MENU_FX_COLORS.infoDim;
        ctx.globalAlpha = j === 0 ? 0.32 : Math.max(0.06, 0.22 - j * 0.04);
        ctx.fillText(glyph, cx, cy);
      }
    }
    ctx.globalAlpha = 1;

    // Office skyline silhouettes + blinking monitors
    const floorY = h;
    for (let i = 0; i < this.buildings.length; i++) {
      const b = this.buildings[i];
      const bx = Math.floor(b.x * w);
      const bw = Math.floor(b.w * w);
      const bh = Math.floor(b.h * h);
      const by = floorY - bh;

      ctx.fillStyle = _MENU_FX_COLORS.bg2;
      ctx.fillRect(bx, by, bw, bh);
      ctx.fillStyle = _MENU_FX_COLORS.bg3;
      ctx.fillRect(bx, by, bw, 4);

      const cols = 2;
      const winW = Math.max(8, Math.floor((bw - 18) / cols));
      const winH = 8;
      for (let m = 0; m < b.monitors; m++) {
        const colIdx = m % cols;
        const rowIdx = Math.floor(m / cols);
        const wx = bx + 6 + colIdx * (winW + 6);
        const wy = by + 14 + rowIdx * 18;
        if (wy + winH > floorY - 8) break;
        const phase = Math.sin(this.elapsed * 2.2 + i * 1.7 + m * 2.3);
        ctx.fillStyle = phase > 0.35
          ? _MENU_FX_COLORS.accentPrimary
          : phase < -0.65
            ? _MENU_FX_COLORS.accentLime
            : _MENU_FX_COLORS.bg4;
        ctx.globalAlpha = phase > 0.35 ? 0.55 : 0.4;
        ctx.fillRect(wx, wy, winW, winH);
      }
      ctx.globalAlpha = 1;
    }
  }
}
