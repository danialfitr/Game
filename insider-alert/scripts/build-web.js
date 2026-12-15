const fs = require("node:fs");
const path = require("node:path");

const projectRoot = path.resolve(__dirname, "..");
const webDirectory = path.join(projectRoot, "www");
const webFiles = [
  "style.css",
  "theme.js",
  "menu-fx.js",
  "notifications.js",
  "tutorial.js",
  "world.js",
  "player.js",
  "npc.js",
  "quests.js",
  "side-quests.js",
  "shop.js",
  "inventory.js",
  "dialogue.js",
  "navigation.js",
  "audio.js",
  "learning.js",
  "ui.js",
  "game.js"
];

fs.rmSync(webDirectory, { recursive: true, force: true });
fs.mkdirSync(webDirectory, { recursive: true });

for (const file of webFiles) {
  fs.copyFileSync(path.join(projectRoot, file), path.join(webDirectory, file));
}

const indexPath = path.join(projectRoot, "index.html");
const gameScriptTag = '  <script src="game.js?v=7"></script>';
const indexHtml = fs.readFileSync(indexPath, "utf8");
if (!indexHtml.includes(gameScriptTag)) {
  throw new Error("Unable to find the game script insertion point in index.html.");
}
fs.writeFileSync(
  path.join(webDirectory, "index.html"),
  indexHtml.replace(
    gameScriptTag,
    '  <script src="native-runtime.js"></script>\n' + gameScriptTag
  )
);

fs.cpSync(
  path.join(projectRoot, "assets"),
  path.join(webDirectory, "assets"),
  { recursive: true }
);
