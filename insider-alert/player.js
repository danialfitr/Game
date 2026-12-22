const _PLAYER_THEME_COLORS = typeof THEME !== "undefined" ? THEME.colors : {
  bg0: "#050b12", bg1: "#07111f", bg2: "#0a1c2b", bg3: "#10263a", bg4: "#153251", bg5: "#1e3d5a",
  text1: "#edf7ff", text2: "#c7dce5", text3: "#a9bdc7",
  accentPrimary: "#54d6c5", accentBright: "#8de9ff", accentLime: "#c8ec64", accentTealDim: "#1d4a48",
  info: "#79d7ff", infoDim: "#315d78", warning: "#ffd34e", danger: "#ff8c76", dangerBg: "#472b32",
  purple: "#d0a4ff", purpleBg: "#34254b"
};

class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.w = 30;
    this.h = 38;
    this.speed = 170;
    this.direction = "down";
    this.moving = false;
    this.animationTime = 0;
  }

  update(deltaSeconds, keys, world, touchInput = { x: 0, y: 0 }) {
    let dx = 0;
    let dy = 0;
    if (keys.has("w") || keys.has("arrowup")) dy -= 1;
    if (keys.has("s") || keys.has("arrowdown")) dy += 1;
    if (keys.has("a") || keys.has("arrowleft")) dx -= 1;
    if (keys.has("d") || keys.has("arrowright")) dx += 1;
    dx += touchInput.x;
    dy += touchInput.y;

    this.moving = dx !== 0 || dy !== 0;
    if (!this.moving) return;

    const magnitude = Math.hypot(dx, dy);
    if (magnitude > 1) {
      dx /= magnitude;
      dy /= magnitude;
    }

    if (Math.abs(dx) > Math.abs(dy)) {
      this.direction = dx < 0 ? "left" : "right";
    } else {
      this.direction = dy < 0 ? "up" : "down";
    }

    this.animationTime += deltaSeconds;
    const distance = this.speed * deltaSeconds;
    this.moveAxis(dx * distance, 0, world);
    this.moveAxis(0, dy * distance, world);
  }

  moveAxis(dx, dy, world) {
    this.x += dx;
    if (world.isBlocked(this)) this.x -= dx;
    this.y += dy;
    if (world.isBlocked(this)) this.y -= dy;
  }

  draw(ctx, camera) {
    const x = Math.round(this.x - camera.x);
    const y = Math.round(this.y - camera.y);
    const step = this.moving && Math.floor(this.animationTime * 8) % 2 === 0 ? 2 : 0;
    const appearance = this.appearance || {};
    const accessories = appearance.accessories || {};

    ctx.save();
    ctx.translate(x, y);

    ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
    ctx.beginPath();
    ctx.ellipse(this.w / 2, this.h - 2, 13, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Hair and face.
    ctx.fillStyle = "#d6b08a";
    ctx.fillRect(7, 7, 16, 14);
    ctx.fillStyle = "#2d2531";
    ctx.fillRect(6, 4, 18, 7);

    if (accessories.head === "cyber-headset") {
      ctx.fillStyle = _PLAYER_THEME_COLORS.bg3;
      ctx.fillRect(3, 8, 4, 9);
      ctx.fillRect(23, 8, 4, 9);
      ctx.fillStyle = _PLAYER_THEME_COLORS.accentPrimary;
      ctx.fillRect(3, 12, 4, 4);
      ctx.fillRect(23, 12, 4, 4);
      ctx.fillRect(7, 4, 16, 2);
    }

    if (accessories.eyewear === "security-visor") {
      ctx.fillStyle = _PLAYER_THEME_COLORS.infoDim;
      ctx.fillRect(7, 12, 16, 5);
      ctx.fillStyle = _PLAYER_THEME_COLORS.accentBright;
      ctx.fillRect(8, 13, 14, 2);
    } else if (accessories.eyewear === "detective-glasses") {
      ctx.fillStyle = "#1c2830";
      ctx.fillRect(8, 12, 6, 5);
      ctx.fillRect(17, 12, 6, 5);
      ctx.fillRect(14, 13, 3, 2);
      ctx.fillStyle = _PLAYER_THEME_COLORS.warning;
      ctx.fillRect(9, 13, 4, 1);
      ctx.fillRect(18, 13, 4, 1);
    }

    const shirtColor = appearance.shirtColor || _PLAYER_THEME_COLORS.infoDim;
    const accentColor = appearance.accentColor || _PLAYER_THEME_COLORS.accentPrimary;
    ctx.fillStyle = shirtColor;
    ctx.fillRect(
      appearance.outfitId === "investigator-outfit" ? 3 : 4,
      20,
      appearance.outfitId === "investigator-outfit" ? 24 : 22,
      14
    );
    if (appearance.trimColor) {
      ctx.fillStyle = appearance.trimColor;
      ctx.fillRect(4, 20, 2, 14);
      ctx.fillRect(24, 20, 2, 14);
    }
    ctx.fillStyle = accentColor;
    ctx.fillRect(12, 21, 6, 13);
    if (accessories.badge === "special-badge") {
      ctx.fillStyle = _PLAYER_THEME_COLORS.accentLime;
      ctx.fillRect(7, 23, 4, 5);
      ctx.fillStyle = "#426047";
      ctx.fillRect(8, 24, 2, 3);
    }

    // Arms and feet.
    ctx.fillStyle = "#d6b08a";
    ctx.fillRect(this.direction === "left" ? 2 : 25, 21 + step, 5, 12);
    ctx.fillRect(this.direction === "right" ? 25 : 2, 21 - step, 5, 12);
    ctx.fillStyle = "#1b2632";
    ctx.fillRect(6, 34, 7, 4);
    ctx.fillRect(17, 34, 7, 4);

    // Directional badge/head indicator.
    ctx.fillStyle = _PLAYER_THEME_COLORS.accentLime;
    if (this.direction === "up") ctx.fillRect(12, 1, 6, 3);
    if (this.direction === "down") ctx.fillRect(12, 35, 6, 3);
    if (this.direction === "left") ctx.fillRect(2, 13, 3, 6);
    if (this.direction === "right") ctx.fillRect(25, 13, 3, 6);
    ctx.restore();
  }
}
