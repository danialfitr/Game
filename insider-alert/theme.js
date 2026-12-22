/**
 * Central design tokens for INSIDER ALERT (mirrors :root variables in style.css).
 * Loaded before world.js, player.js, npc.js, and game.js.
 */
const THEME = Object.freeze({
  colors: Object.freeze({
    // 6 dark surface shades
    bg0: "#050b12",
    bg1: "#07111f",
    bg2: "#0a1c2b",
    bg3: "#10263a",
    bg4: "#153251",
    bg5: "#1e3d5a",

    // 3 text shades
    text1: "#edf7ff",
    text2: "#c7dce5",
    text3: "#a9bdc7",

    // Primary neon cyan / green (consolidated from #6ed2a7, #54d6c5, #67d7a5, #c8ec64)
    accentPrimary: "#54d6c5",
    accentBright: "#8de9ff",
    accentLime: "#c8ec64",
    accentTealDim: "#1d4a48",

    // Info blue
    info: "#79d7ff",
    infoDim: "#315d78",

    // Warning amber
    warning: "#ffd34e",

    // Danger red
    danger: "#ff8c76",
    dangerBg: "#472b32",

    // Server / lab accent
    purple: "#d0a4ff",
    purpleBg: "#34254b"
  }),
  space: Object.freeze({
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32
  }),
  fontSizes: Object.freeze({
    xs: 14,
    sm: 16,
    md: 18,
    lg: 24,
    xl: 32
  }),
  fontStack: '"Courier New", monospace',
  radius: Object.freeze({
    none: 0,
    sm: 2,
    md: 4
  }),
  borders: Object.freeze({
    thin: 1,
    base: 2,
    thick: 3,
    frame: 4
  }),
  zIndex: Object.freeze({
    base: 1,
    hud: 6,
    controls: 8,
    panel: 10,
    modal: 12,
    shop: 16,
    sideQuests: 18,
    alert: 20,
    toast: 30
  })
});

if (typeof module !== "undefined" && module.exports) {
  module.exports = { THEME };
}
