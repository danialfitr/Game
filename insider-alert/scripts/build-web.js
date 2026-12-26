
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
  fs.copyFileSync(
    path.join(projectRoot, file),
    path.join(webDirectory, file)
  );
}

const indexPath = path.join(projectRoot, "index.html");
fs.copyFileSync(indexPath, path.join(webDirectory, "index.html"));

fs.cpSync(
  path.join(projectRoot, "assets"),
  path.join(webDirectory, "assets"),
  { recursive: true }
);

console.log("Web build completed successfully.");
