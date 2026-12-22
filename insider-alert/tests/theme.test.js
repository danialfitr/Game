const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const { THEME } = require("../theme.js");

test("THEME defines at most 24 palette colors and required design scales", () => {
  const colorKeys = Object.keys(THEME.colors);
  assert.ok(colorKeys.length > 0 && colorKeys.length <= 24);
  assert.deepEqual(THEME.space, { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 });
  assert.deepEqual(THEME.fontSizes, { xs: 14, sm: 16, md: 18, lg: 24, xl: 32 });
  assert.ok(THEME.fontStack.includes("Courier New"));
});

test("style.css defines :root tokens matching THEME and enforces >=14px font sizes", () => {
  const css = fs.readFileSync(path.join(__dirname, "..", "style.css"), "utf8");
  assert.ok(css.includes("--accent-primary: " + THEME.colors.accentPrimary.toLowerCase()));
  assert.ok(css.includes("--bg-1: " + THEME.colors.bg1.toLowerCase()));
  assert.ok(css.includes("--fs-xs: 14px;"));
  assert.ok(css.includes("--fs-sm: 16px;"));
  assert.ok(css.includes(".btn {"));
  assert.ok(css.includes(".btn--primary {"));
  assert.ok(css.includes(".close-btn {"));
  assert.ok(css.includes(".chip {"));
  assert.ok(css.includes(".progress-bar {"));

  const marker = "#game-shell {";
  const body = css.slice(css.indexOf(marker));
  const hexes = body.match(/#[0-9a-fA-F]{3,8}\b/g) || [];
  assert.equal(hexes.length, 0, "No hardcoded hex colors should remain in style.css body");

  const smallFonts = (body.match(/font-size\s*:\s*(\d+(?:\.\d+)?)px/g) || []).filter(s => {
    const m = s.match(/(\d+(?:\.\d+)?)px/);
    return m && parseFloat(m[1]) < 14;
  });
  assert.equal(smallFonts.length, 0, "No font-size below 14px should remain in style.css body");
});
