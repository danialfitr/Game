const _GAME_THEME_COLORS = typeof THEME !== "undefined" ? THEME.colors : {
  bg0: "#050b12", bg1: "#07111f", bg2: "#0a1c2b", bg3: "#10263a", bg4: "#153251", bg5: "#1e3d5a",
  text1: "#edf7ff", text2: "#c7dce5", text3: "#a9bdc7",
  accentPrimary: "#54d6c5", accentBright: "#8de9ff", accentLime: "#c8ec64", accentTealDim: "#1d4a48",
  info: "#79d7ff", infoDim: "#315d78", warning: "#ffd34e", danger: "#ff8c76", dangerBg: "#472b32",
  purple: "#d0a4ff", purpleBg: "#34254b"
};

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d", { alpha: false });
ctx.imageSmoothingEnabled = false;

const mainWorld = new World();
const tutorialWorld = new TutorialWorld();
let world = mainWorld;
const startPosition = { x: 8 * mainWorld.tileSize, y: 7 * mainWorld.tileSize };
const tutorialStartPosition = { x: 7 * tutorialWorld.tileSize, y: 6 * tutorialWorld.tileSize };
const player = new Player(startPosition.x, startPosition.y);
const soundFx = new SoundFX();
window.soundFx = soundFx;
window.SoundFX = SoundFX;
window.__audioDebug = () => soundFx.getDebugInfo();
const ui = new UI();
ui.setSoundHooks({
  onHover: () => soundFx.playButtonHover(),
  onClick: () => soundFx.playButtonClick(),
  onLocked: () => soundFx.playLockedButton(),
  onMusicMode: mode => soundFx.setMusicMode(mode)
});
const keys = new Set();
const touchInput = { x: 0, y: 0 };
const camera = { x: 0, y: 0 };
const mainNpcs = NPC_ROSTER;
const tutorialNpcs = [
  new NPC({
    id: "tutorial-coach",
    name: "Coach Kai",
    role: "Security Trainer",
    shortName: "COACH",
    x: 4 * tutorialWorld.tileSize,
    y: 4 * tutorialWorld.tileSize + 4,
    skin: "#d6b08a",
    hair: "#2b3042",
    shirt: "#24665f",
    accent: _GAME_THEME_COLORS.accentLime
  })
];
let npcs = mainNpcs;
const SAVE_KEY = "insider-alert-save-v1";
const PREFERENCES_KEY = "insider-alert-preferences-v1";
const allOfficeLocations = mainWorld.rooms.map(room => room.name);

const TUTORIAL_CHALLENGE = {
  mode: "tutorial",
  scenario: "You notice an unlabelled USB flash drive on a shared office desk near confidential project folders. What is the safest action?",
  learning: "Training Challenge · Security Decision",
  facts: [
    ["Location", "Shared Training Desk"],
    ["Item", "Unlabelled personal USB flash drive"],
    ["Policy", "Only authorized devices may connect to SecureTech systems"]
  ],
  answers: [
    "A. Plug it into your workstation to check whose files are on it.",
    "B. Leave it disconnected and report it through the approved security channel.",
    "C. Take it home and open it on a personal laptop."
  ],
  correct: 1,
  explanation: "Correct! Never plug unknown removable media into company or personal devices. Report it through the approved security channel.",
  consequences: [
    "Plugging in an unknown USB risks malware and policy violations. Report it instead.",
    "",
    "Taking unknown media home creates additional security and confidentiality risks. Report it to Security."
  ]
};

let mainQuests = null;
let mainInventory = null;
let mainNavigation = null;
let quests = null;
let sideQuests = null;
let sideQuestUI = null;
let inventory = null;
let securityStore = null;
let dialogue = null;
let navigation = null;
let learning = null;
let learningUI = null;
let tutorialActive = false;
let tutorialSession = null;
let savedMainPlayer = null;
let running = false;
let paused = false;
let inventoryOpen = false;
let journalOpen = false;
let finalResultsOpen = false;
let missionCompleteOpen = false;
let emergencyAlertOpen = false;
let storyIntroOpen = false;
let settingsOpen = false;
let lastTime = 0;
let lastSaveTime = 0;
let lastRoom = "";
let contextualTutorial = null;
let coldOpenOpen = false;
let coldOpenTimer = null;
let joystickPointerId = null;
let unlockedLocations = [...allOfficeLocations];
let nativeSaveQueue = Promise.resolve();
let lifecycleWasPaused = false;
let startupPromise = null;
let appActive = true;
let animationFrameId = null;

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.max(1, Math.round(rect.width * pixelRatio));
  const height = Math.max(1, Math.round(rect.height * pixelRatio));
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  ctx.imageSmoothingEnabled = false;
  updateCamera(true);
}

function viewportSize() {
  return {
    width: canvas.clientWidth || canvas.width,
    height: canvas.clientHeight || canvas.height
  };
}

function updateCamera(snap = false) {
  const viewport = viewportSize();
  const targetX = player.x + player.w / 2 - viewport.width / 2;
  const targetY = player.y + player.h / 2 - viewport.height / 2;
  const maxX = Math.max(0, world.width - viewport.width);
  const maxY = Math.max(0, world.height - viewport.height);
  const nextX = Math.max(0, Math.min(maxX, targetX));
  const nextY = Math.max(0, Math.min(maxY, targetY));
  const smoothing = snap ? 1 : 0.16;
  camera.x += (nextX - camera.x) * smoothing;
  camera.y += (nextY - camera.y) * smoothing;
}

function destinationForObjective() {
  const objective = quests && quests.getNextObjective();
  if (!objective) return null;
  if (objective.npcId) {
    const npc = npcs.find(person => person.id === objective.npcId);
    if (npc) {
      return {
        x: npc.x + npc.w / 2,
        y: npc.y + npc.h / 2,
        type: "npc",
        label: objective.text
      };
    }
  }
  if (objective.objectId) {
    const object = world.interactables.find(item => item.id === objective.objectId);
    if (object) {
      return {
        x: object.x + 17,
        y: object.y + 17,
        type: "object",
        label: objective.text
      };
    }
  }
  if (objective.room) {
    const room = world.rooms.find(item => item.name === objective.room);
    if (room) {
      return {
        x: (room.x + room.w / 2) * world.tileSize,
        y: (room.y + room.h / 2) * world.tileSize,
        type: "room",
        label: objective.text
      };
    }
  }
  return null;
}

function updateNavigation(time = performance.now()) {
  if (!navigation || !quests) return;
  const destination = running ? destinationForObjective() : null;
  navigation.update(player, destination, quests.state.currentMission);
  ui.setNavigation(
    destination ? destination.label : "",
    navigation.distanceMeters,
    navigation.bearing(player)
  );
  navigation.drawMinimap(player, npcs, destination, world.rooms, time);
}

function updateLocation() {
  const roomName = world.getRoomName(player);
  ui.setRoomName(roomName);
  if (roomName !== lastRoom) {
    lastRoom = roomName;
    quests.visitRoom(roomName);
  }
  updateInteractionPrompt();
}

function updateInteractionPrompt() {
  const npc = findNearbyNpc();
  if (npc) {
    ui.setInteractionPrompt(npc.role + " · " + npc.name);
    return;
  }
  const object = world.getNearbyObject(player);
  ui.setInteractionPrompt(object ? world.getObjectTypeName(object) : "");
}

function draw() {
  const viewport = viewportSize();
  ctx.clearRect(0, 0, viewport.width, viewport.height);
  world.draw(ctx, camera, quests, sideQuests);
  navigation.drawPath(ctx, camera);
  player.draw(ctx, camera);
  npcs.forEach(npc => npc.draw(
    ctx, camera, quests, npc.distanceTo(player) < 52, sideQuests
  ));
  const destination = destinationForObjective();
  if (destination && destination.type === "room") {
    navigation.drawObjectiveMarker(ctx, camera);
  }
  updateLocation();
  drawNearestPromptBadge(ctx, camera);
}

function drawNearestPromptBadge(context, cam) {
  if (!running || paused || dialogue.isOpen) return;
  const npc = findNearbyNpc();
  const obj = npc ? null : world.getNearbyObject(player);
  if (!npc && !obj) return;

  const targetX = npc ? npc.x + npc.w / 2 : obj.x + 17;
  const targetY = npc ? npc.y - 22 : obj.y - 22;
  const sx = Math.round(targetX - cam.x);
  const sy = Math.round(targetY - cam.y);
  const keyLabel = ui.touchDevice ? "TAP" : "E";
  const actionLabel = npc
    ? (npc.id === "security-store-attendant" ? "Shop" : "Talk")
    : "Inspect";
  const label = "[" + keyLabel + "] " + actionLabel;

  const reducedMotion = document.body && document.body.classList.contains("reduced-motion");
  const bob = reducedMotion ? 0 : Math.sin(performance.now() * 0.007) * 2;
  const pulse = reducedMotion ? 1 : 0.85 + 0.15 * Math.sin(performance.now() * 0.008);

  context.save();
  context.font = "bold 12px Courier New";
  const textW = context.measureText(label).width;
  const padX = 8;
  const boxW = textW + padX * 2;
  const boxH = 22;
  const bx = Math.round(sx - boxW / 2);
  const by = Math.round(sy - boxH + bob);

  context.globalAlpha = 0.94 * pulse;
  context.fillStyle = _GAME_THEME_COLORS.bg1;
  context.fillRect(bx, by, boxW, boxH);
  context.strokeStyle = _GAME_THEME_COLORS.accentLime;
  context.lineWidth = 2;
  context.strokeRect(bx, by, boxW, boxH);

  context.globalAlpha = 1;
  context.fillStyle = _GAME_THEME_COLORS.accentLime;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(label, sx, by + boxH / 2 + 1);
  context.restore();
}

function updateContextualTutorialHint() {
  if (tutorialActive || !contextualTutorial || !running || paused) return;
  if (contextualTutorial.isDone()) {
    ui.hideTutorialBanner();
    return;
  }
  const nearInteractable = Boolean(findNearbyNpc() || world.getNearbyObject(player));
  const dest = destinationForObjective();
  const objectiveRoom = dest && quests ? world.getRoomName({ x: dest.x, y: dest.y, w: 1, h: 1 }) : "";
  const currentRoom = world.getRoomName(player);
  const hasRemoteObjective = Boolean(dest && objectiveRoom && objectiveRoom !== currentRoom);
  const hasCollectedItem = Boolean(inventory && inventory.ids.length > 1);
  const hasCompletedObjective = Boolean(quests && quests.completedMissions && quests.completedMissions.length > 0);
  const hint = contextualTutorial.getRelevantHint({
    nearInteractable,
    hasRemoteObjective,
    hasCollectedItem,
    hasCompletedObjective
  });
  if (hint) {
    ui.showContextualHint(hint);
  } else {
    ui.hideTutorialBanner();
  }
}

function loop(time) {
  animationFrameId = null;
  if (!appActive) return;
  const audioModalOpen = Boolean(
    (dialogue && dialogue.isOpen) || emergencyAlertOpen || storyIntroOpen ||
    inventoryOpen || journalOpen || (securityStore && securityStore.isOpen) ||
    (sideQuestUI && sideQuestUI.isOpen) || settingsOpen ||
    (learningUI && learningUI.isOpen) || finalResultsOpen || missionCompleteOpen ||
    coldOpenOpen || (running && paused)
  );
  soundFx.setModalDucked(audioModalOpen);
  const deltaSeconds = Math.min((time - lastTime) / 1000 || 0, 0.05);
  lastTime = time;
  const canMove = running && !paused && !storyIntroOpen && !coldOpenOpen &&
    !inventoryOpen && !journalOpen && !securityStore.isOpen &&
    !sideQuestUI.isOpen && !settingsOpen &&
    !(learningUI && learningUI.isOpen) && !dialogue.isOpen && !finalResultsOpen;
  if (canMove) {
    player.update(deltaSeconds, keys, world, touchInput);
    if (player.moving && contextualTutorial && !tutorialActive) {
      if (contextualTutorial.markLearned("move")) updateContextualTutorialHint();
    }
    if (tutorialActive) updateTutorialMovement();
    else updateContextualTutorialHint();
    updateCamera();
    updateNavigation(time);
    if (time - lastSaveTime > 2500) {
      saveProgress(false);
      lastSaveTime = time;
    }
  }
  soundFx.updateFootsteps(
    player.moving,
    deltaSeconds,
    world.getRoomName(player),
    canMove && appActive
  );
  ui.updateScoreAnimation(deltaSeconds);
  draw();
  if (appActive) animationFrameId = requestAnimationFrame(loop);
}

function startLoop() {
  if (appActive && animationFrameId === null) {
    animationFrameId = requestAnimationFrame(loop);
  }
}

function handleQuestChange(event) {
  if (event.type === "story-decision") {
    ui.showToast(event.choice.impact + ".");
  } else if (event.type === "objective") {
    const objective = event.mission.objectives.find(item => item.id === event.objectiveId);
    ui.showToast("Objective complete: " + objective.text, { type: "success" });
    soundFx.play("objectiveComplete");
    evaluateCurrentRoom();
  } else if (event.type === "correct-answer") {
    ui.setScore(quests.score);
    soundFx.play("answerCorrect");
    saveProgress(false);
  } else if (event.type === "incorrect-answer") {
    soundFx.play("answerWrong");
  } else if (event.type === "mission-complete") {
    soundFx.play("missionComplete");
    const challengeObject = world.interactables.find(item =>
      item.id === event.mission.challengeObjectId
    );
    if (challengeObject && challengeObject.itemId) inventory.collect(challengeObject.itemId);
    paused = true;
    missionCompleteOpen = true;
    keys.clear();
    resetJoystick();
    ui.showMissionComplete(event.mission, event.nextMission, quests);
    evaluateCurrentRoom();
  } else if (event.type === "game-complete") {
    const newlyUnlocked = learning && learning.unlockStoryMode();
    soundFx.play("badge");
    if (!newlyUnlocked) soundFx.play("gameVictory");
    const challengeObject = world.interactables.find(item =>
      item.id === event.mission.challengeObjectId
    );
    if (challengeObject && challengeObject.itemId) inventory.collect(challengeObject.itemId);
    ui.showMissionNotification("STORY COMPLETE · TRUSTED INVESTIGATOR BADGE UNLOCKED", true);
    finalResultsOpen = true;
    paused = true;
    ui.showResults(quests);
  } else if (event.type === "emergency-alert") {
    soundFx.play("emergencyAlert");
    paused = true;
    emergencyAlertOpen = true;
    keys.clear();
    resetJoystick();
    ui.showEmergencyAlert();
  } else if (event.type === "emergency-acknowledged") {
    emergencyAlertOpen = false;
    paused = false;
    ui.hideEmergencyAlert();
  } else if (event.type === "emergency-complete") {
    const alertObject = world.interactables.find(item => item.id === "security-dashboard");
    if (alertObject && alertObject.itemId) inventory.collect(alertObject.itemId);
    soundFx.play("missionComplete");
    ui.showMissionNotification(
      event.isCorrect
        ? "EMERGENCY REVIEW COMPLETE · +10 SECURITY POINTS"
        : "EMERGENCY REVIEW COMPLETE · LESSON RECORDED"
    );
  } else if (event.type === "objective-locked") {
    ui.showToast("Complete the earlier mission objectives first.", { type: "warning" });
  } else if (event.type === "side-quest-reward") {
    soundFx.play("correct");
    ui.showToast(event.quest.title + " reward: +" + event.reward + " Security Points.");
  }
  if (quests) {
    ui.setScore(quests.score);
    ui.renderQuest(quests);
    updateNavigation();
    saveProgress(false);
  }
}

function handleInventoryChange(event) {
  if (event.type === "item-collected") {
    const object = world.interactables.find(item => item.itemId === event.itemId);
    if (object) {
      object.discoveryUntil = performance.now() + 1100;
      ui.showEvidenceDiscovery(event.item.name);
    } else {
      ui.showToast("Collected: " + event.item.name);
    }
    soundFx.play("evidencePickup");
    saveProgress(false);
  }
}

function handleStoreChange(event) {
  player.appearance = securityStore.getAppearance();
  ui.setScore(mainQuests.score);
  if (event && event.type === "purchase") soundFx.play("purchase");
  if (event && event.type === "close" && tutorialActive &&
      tutorialSession && tutorialSession.stepId === "store" &&
      tutorialSession.storeOpened) {
    learning.completeTutorialStep("store");
    soundFx.play("correct");
    advanceTutorialStep("pauseInventory");
  }
  saveProgress(false);
}

function handleSideQuestChange(event) {
  if (event.type === "discovered") {
    ui.showToast("Side quest available: " + event.quest.title);
  } else if (event.type === "started") {
    soundFx.play("interact");
  } else if (event.type === "completed") {
    soundFx.play("missionComplete");
    ui.showMissionNotification(
      "SIDE QUEST COMPLETE · " + event.quest.title.toUpperCase() +
      " · +" + event.reward + " SP"
    );
    ui.showToast("Side quest complete: " + event.quest.title +
      " · +" + event.reward + " Security Points.");
  } else if (event.type === "abandoned") {
    ui.showToast("Side quest abandoned: " + event.quest.title);
  } else if (event.type === "progress") {
    soundFx.play("answerCorrect");
  } else if (event.type === "step-inspected") {
    soundFx.play("evidencePickup");
    ui.showToast("Inspected: " + event.step.title);
  }
  ui.setScore(quests.score);
  ui.renderQuest(quests);
  saveProgress(false);
}

function openSideQuestMenu(questId) {
  if (!sideQuestUI) return;
  keys.clear();
  resetJoystick();
  sideQuestUI.open(questId);
}

function openSettings() {
  settingsOpen = true;
  keys.clear();
  resetJoystick();
  document.getElementById("settings-panel").classList.remove("hidden");
}

function closeSettings() {
  settingsOpen = false;
  document.getElementById("settings-panel").classList.add("hidden");
}

function openStore() {
  if (!securityStore) return;
  keys.clear();
  resetJoystick();
  if (tutorialActive && tutorialSession && tutorialSession.stepId === "store") {
    tutorialSession.storeOpened = true;
    updateTutorialBanner();
  }
  securityStore.open();
}

function openLearningCenter(view = "dashboard") {
  if (!learningUI) return;
  keys.clear();
  resetJoystick();
  learningUI.open(view);
}

function initializeSystems(saved = {}) {
  mainQuests = new QuestSystem(saved, handleQuestChange);
  quests = mainQuests;
  sideQuests = new SideQuestSystem(saved.sideQuests, mainQuests, handleSideQuestChange);
  if (!sideQuestUI) {
    sideQuestUI = new SideQuestUI(sideQuests, {
      isInGame: () => running && !tutorialActive,
      onChange: event => {
        if (event.type === "incorrect-answer") soundFx.play("incorrect");
      }
    });
  } else {
    sideQuestUI.setSystem(sideQuests);
  }
  const savedShopItems = saved.shop && Array.isArray(saved.shop.ownedItemIds)
    ? saved.shop.ownedItemIds : [];
  const inventoryItems = [
    ...(Array.isArray(saved.inventoryItems) ? saved.inventoryItems : []),
    ...savedShopItems,
    "default-security-uniform"
  ];
  mainInventory = new Inventory(inventoryItems, handleInventoryChange);
  inventory = mainInventory;
  securityStore = new SecurityStore(saved.shop, mainQuests, mainInventory, handleStoreChange);
  player.appearance = securityStore.getAppearance();
  dialogue = new DialogueSystem({
    quests: mainQuests,
    inventory: mainInventory,
    soundFx,
    onChange: event => {
      if (event.type === "dialogue-open" || event.type === "challenge-open") {
        soundFx.play("modalToggle");
      } else if (event.type === "correct-answer" || event.type === "incorrect-answer" ||
          event.type === "story-decision") {
        handleQuestChange(event);
      } else if (event.type === "npc-conversation" && tutorialActive &&
          event.npc && event.npc.id === "tutorial-coach") {
        onTutorialCoachTalked();
      }
    }
  });
  mainNavigation = new Navigation(mainWorld, document.getElementById("minimap-canvas"));
  navigation = mainNavigation;
  contextualTutorial = typeof ContextualTutorial === "function"
    ? new ContextualTutorial(saved.contextualTutorial)
    : null;
  const savedLearning = saved.learning && typeof saved.learning === "object"
    ? saved.learning : {};
  learning = new LearningSystem({
    ...savedLearning,
    storyModeUnlocked: savedLearning.storyModeUnlocked === true ||
      mainQuests.completedMissions.length > 0
  }, mainQuests, event => {
    ui.setScore(mainQuests.score);
    ui.updateLearningMenuState(learning.storyModeUnlocked, learning.overallProgressPercent);
    if (event.type === "story-mode-unlocked") soundFx.play("gameVictory");
    saveProgress(false);
  });
  if (!learningUI) {
    learningUI = new LearningCenterUI(learning, {
      onPlaySound: kind => soundFx.play(kind),
      onNotify: msg => ui.showToast(msg),
      onStartTutorial: () => startTutorialMode(),
      onStartStoryMode: () => {
        void startStoryModeFromLearning();
      },
      onReturnToMenu: () => {
        ui.showMainMenu();
      }
    });
  } else {
    learningUI.setSystem(learning);
  }
  unlockedLocations = Array.isArray(saved.unlockedLocations)
    ? allOfficeLocations.filter(location => saved.unlockedLocations.includes(location))
    : [...allOfficeLocations];
  if (!unlockedLocations.length) unlockedLocations = [...allOfficeLocations];
  ui.setScore(mainQuests.score);
  ui.renderQuest(mainQuests);
  ui.updateLearningMenuState(learning.storyModeUnlocked, learning.overallProgressPercent);
  updateNavigation();
}

function evaluateCurrentRoom() {
  if (!quests) return;
  const roomName = world.getRoomName(player);
  const objective = quests.getNextObjective();
  if (objective && objective.room === roomName) quests.visitRoom(roomName);
}

function parseSave(stored) {
  if (!stored) return null;
  try {
    const parsed = JSON.parse(stored);
    if (!parsed || ![1, 2, 3].includes(parsed.version) || !parsed.position ||
        !Number.isFinite(parsed.position.x) || !Number.isFinite(parsed.position.y) ||
        !Number.isFinite(parsed.score) || parsed.score < 0) {
      console.warn("Saved game progress has an invalid format.");
      ui.showToast("Saved progress is invalid. Start a new game to reset it.");
      return null;
    }
    return parsed;
  } catch (error) {
    console.warn("Unable to parse saved game progress.", error);
    ui.showToast("Saved progress could not be read.");
    return null;
  }
}

function requestLandscapeOrientation() {
  const orientation = window.screen && window.screen.orientation;
  if (!ui.touchDevice || !orientation || typeof orientation.lock !== "function") return;

  try {
    const request = orientation.lock("landscape");
    if (request && typeof request.catch === "function") {
      request.catch(() => ui.updateOrientationHint());
    }
  } catch (error) {
    ui.updateOrientationHint();
  }
}

function readSave() {
  try {
    return parseSave(localStorage.getItem(SAVE_KEY));
  } catch (error) {
    console.warn("Unable to read saved game progress.", error);
    ui.showToast("Saved progress could not be read in this browser.");
    return null;
  }
}

async function loadSavedProgress() {
  const browserSave = readSave();
  const nativeStorage = window.insiderAlertNative;
  if (!nativeStorage || !nativeStorage.isNative) return browserSave;

  try {
    const nativeRaw = await nativeStorage.getSave();
    const nativeSave = parseSave(nativeRaw);
    if (nativeSave) {
      try {
        localStorage.setItem(SAVE_KEY, nativeRaw);
      } catch (error) {
        console.warn("Unable to mirror native progress to browser storage.", error);
      }
      return nativeSave;
    }
    if (browserSave) await nativeStorage.setSave(JSON.stringify(browserSave));
  } catch (error) {
    console.error("Unable to load native saved game progress.", error);
    ui.showToast("Native save storage is unavailable. Using browser save if present.");
  }
  return browserSave;
}

function persistNativeSave(serialized) {
  const nativeStorage = window.insiderAlertNative;
  if (!nativeStorage || !nativeStorage.isNative) return Promise.resolve(false);
  nativeSaveQueue = nativeSaveQueue
    .then(() => nativeStorage.setSave(serialized))
    .then(() => true)
    .catch(error => {
      console.error("Unable to save native game progress.", error);
      ui.showToast("Native save failed. Browser progress remains available.");
      return false;
    });
  return nativeSaveQueue;
}

function hasStoryProgress(saved) {
  if (!saved) return false;
  return Boolean(
    saved.storyIntroSeen === true ||
    (Array.isArray(saved.completedMissions) && saved.completedMissions.length > 0) ||
    saved.storyStarted === true
  );
}

function getContinueSummary(saved) {
  if (!hasStoryProgress(saved)) return null;
  const chapter = Number.isInteger(saved.currentMission) && saved.currentMission > 0
    ? saved.currentMission
    : 1;
  const score = Number.isFinite(saved.score) ? Math.max(0, Math.round(saved.score)) : 0;
  return { chapter, score };
}

function createTutorialQuests() {
  const progress = {
    "talk-coach": false,
    "inspect-terminal": false,
    challengeComplete: false
  };
  const mission = {
    id: 0,
    title: "Training Wing",
    description: "Practice talking to staff, following objectives, and solving a security challenge.",
    learningSummary: "Great job completing your SecureTech Academy field training.",
    objectives: [
      { id: "talk-coach", text: "Talk to Coach Kai using E / INTERACT.", npcId: "tutorial-coach" },
      { id: "inspect-terminal", text: "Inspect the Training Terminal.", objectId: "training-terminal" }
    ],
    challengeObjectId: "training-terminal",
    challenge: TUTORIAL_CHALLENGE
  };
  return {
    isTutorial: true,
    state: { currentMission: 0 },
    get score() { return mainQuests ? mainQuests.score : 0; },
    spendPoints(amount) { return mainQuests ? mainQuests.spendPoints(amount) : false; },
    awardLearningPoints(amount) { return mainQuests ? mainQuests.awardLearningPoints(amount) : false; },
    get activeMission() { return progress.challengeComplete ? null : mission; },
    get currentChapter() { return "T"; },
    get emergencyActive() { return false; },
    get emergencyStage() { return "none"; },
    get pendingDecision() { return null; },
    get overallProgressPercent() { return this.missionProgressPercent(0); },
    missionProgressPercent() {
      const done = (progress["talk-coach"] ? 1 : 0) +
        (progress["inspect-terminal"] ? 1 : 0) +
        (progress.challengeComplete ? 1 : 0);
      return Math.round((done / 3) * 100);
    },
    missionProgress() { return progress; },
    visitRoom() { return false; },
    wasObjectCompleted(id) {
      return id === "training-terminal" && progress["inspect-terminal"];
    },
    wasNpcObjectiveCompleted(id) {
      return id === "tutorial-coach" && progress["talk-coach"];
    },
    getNextObjective() {
      if (!progress["talk-coach"]) return mission.objectives[0];
      if (!progress["inspect-terminal"]) return mission.objectives[1];
      if (!progress.challengeComplete) {
        return {
          id: "tutorial-challenge",
          text: "Solve the Security Challenge at the Training Terminal.",
          objectId: "training-terminal",
          isChallenge: true
        };
      }
      return null;
    },
    canStartChallenge() {
      return progress["talk-coach"] && progress["inspect-terminal"] && !progress.challengeComplete;
    },
    completeObjective(id) {
      if (id === "talk-coach" && !progress["talk-coach"]) {
        progress["talk-coach"] = true;
        soundFx.play("interact");
        ui.renderQuest(this);
        updateNavigation();
        return true;
      }
      if (id === "inspect-terminal" && progress["talk-coach"] && !progress["inspect-terminal"]) {
        progress["inspect-terminal"] = true;
        soundFx.play("interact");
        learning.completeTutorialStep("mission");
        advanceTutorialStep("challenge");
        ui.renderQuest(this);
        updateNavigation();
        return true;
      }
      return false;
    },
    finishChallenge() {
      if (!this.canStartChallenge()) return false;
      progress.challengeComplete = true;
      learning.completeTutorialStep("challenge");
      ui.showMissionNotification("SECURITY CHALLENGE COMPLETE");
      soundFx.play("mission");
      advanceTutorialStep("store");
      ui.renderQuest(this);
      updateNavigation();
      return true;
    }
  };
}

function startTutorialMode() {
  requestLandscapeOrientation();
  if (learningUI && learningUI.isOpen) learningUI.close();
  securityStore.close();
  sideQuestUI.close();
  closeSettings();
  dialogue.close();

  if (!tutorialActive) {
    savedMainPlayer = {
      x: player.x,
      y: player.y,
      direction: player.direction
    };
  }

  tutorialActive = true;
  world = tutorialWorld;
  npcs = tutorialNpcs;
  quests = createTutorialQuests();
  inventory = new Inventory([], event => {
    if (event.type === "item-collected") {
      soundFx.play("interact");
      ui.showToast("Collected: " + event.item.name);
    }
  });
  navigation = new Navigation(tutorialWorld, document.getElementById("minimap-canvas"));
  dialogue.quests = quests;
  dialogue.inventory = inventory;

  player.x = tutorialStartPosition.x;
  player.y = tutorialStartPosition.y;
  player.direction = "down";
  player.animationTime = 0;

  let startStep = "movement";
  if (!learning.tutorialCompleted) {
    const steps = learning.state.tutorial.steps;
    if (steps.movement && !steps.interaction) startStep = "interaction";
    else if (steps.interaction && !steps.mission) {
      quests.missionProgress(0)["talk-coach"] = true;
      inventory.collect("training-handbook");
      startStep = "mission";
    } else if (steps.mission && !steps.challenge) {
      quests.missionProgress(0)["talk-coach"] = true;
      quests.missionProgress(0)["inspect-terminal"] = true;
      inventory.collect("training-handbook");
      startStep = "challenge";
    } else if (steps.challenge && !steps.store) {
      quests.missionProgress(0)["talk-coach"] = true;
      quests.missionProgress(0)["inspect-terminal"] = true;
      quests.missionProgress(0).challengeComplete = true;
      inventory.collect("training-handbook");
      startStep = "store";
    } else if (steps.store && !steps.pauseInventory) {
      quests.missionProgress(0)["talk-coach"] = true;
      quests.missionProgress(0)["inspect-terminal"] = true;
      quests.missionProgress(0).challengeComplete = true;
      inventory.collect("training-handbook");
      startStep = "pauseInventory";
    }
  }

  tutorialSession = {
    stepId: startStep,
    dirs: { up: false, down: false, left: false, right: false },
    storeOpened: false,
    inventoryOpened: false,
    inventoryDone: false,
    pauseOpened: false,
    pauseDone: false
  };

  running = true;
  paused = false;
  inventoryOpen = false;
  journalOpen = false;
  finalResultsOpen = false;
  missionCompleteOpen = false;
  emergencyAlertOpen = false;
  storyIntroOpen = false;
  ui.hideInventory();
  ui.hideStoryIntro();
  ui.hideJournal();
  ui.hideResults();
  ui.hideMissionComplete();
  ui.hideEmergencyAlert();
  ui.hideMissionNotification();
  ui.showGame();
  ui.renderQuest(quests);
  ui.setScore(mainQuests.score);
  updateCamera(true);
  updateNavigation();
  updateTutorialBanner();
  soundFx.unlock();
  canvas.focus({ preventScroll: true });
}

function exitTutorialMode(openDashboard = true) {
  if (!tutorialActive) return;
  tutorialActive = false;
  tutorialSession = null;
  running = false;
  paused = false;
  inventoryOpen = false;
  journalOpen = false;
  keys.clear();
  resetJoystick();
  securityStore.close();
  dialogue.close();
  ui.hideInventory();
  ui.hidePause();
  ui.hideTutorialBanner();
  ui.hideMissionNotification();

  world = mainWorld;
  npcs = mainNpcs;
  quests = mainQuests;
  inventory = mainInventory;
  navigation = mainNavigation;
  dialogue.quests = mainQuests;
  dialogue.inventory = mainInventory;
  if (savedMainPlayer) {
    player.x = savedMainPlayer.x;
    player.y = savedMainPlayer.y;
    player.direction = savedMainPlayer.direction;
    savedMainPlayer = null;
  }
  ui.showMainMenu();
  const mainState = mainQuests.saveState();
  ui.showContinue(hasStoryProgress(mainState), getContinueSummary(mainState));
  ui.updateLearningMenuState(learning.storyModeUnlocked, learning.overallProgressPercent);
  if (openDashboard && learningUI) {
    learningUI.open("dashboard");
  }
}

function advanceTutorialStep(nextStepId) {
  if (!tutorialActive || !tutorialSession) return;
  tutorialSession.stepId = nextStepId;
  updateTutorialBanner();
  saveProgress(false);
}

function updateTutorialMovement() {
  if (!tutorialSession || tutorialSession.stepId !== "movement" || !player.moving) return;
  let dx = 0;
  let dy = 0;
  if (keys.has("w") || keys.has("arrowup")) dy -= 1;
  if (keys.has("s") || keys.has("arrowdown")) dy += 1;
  if (keys.has("a") || keys.has("arrowleft")) dx -= 1;
  if (keys.has("d") || keys.has("arrowright")) dx += 1;
  dx += touchInput.x;
  dy += touchInput.y;

  let changed = false;
  if (dx < -0.25 && !tutorialSession.dirs.left) { tutorialSession.dirs.left = true; changed = true; }
  if (dx > 0.25 && !tutorialSession.dirs.right) { tutorialSession.dirs.right = true; changed = true; }
  if (dy < -0.25 && !tutorialSession.dirs.up) { tutorialSession.dirs.up = true; changed = true; }
  if (dy > 0.25 && !tutorialSession.dirs.down) { tutorialSession.dirs.down = true; changed = true; }

  if (changed) {
    updateTutorialBanner();
    const dirs = tutorialSession.dirs;
    if (dirs.up && dirs.down && dirs.left && dirs.right) {
      learning.completeTutorialStep("movement");
      ui.showMissionNotification("MOVEMENT COMPLETE · NEXT: TALK TO COACH KAI");
      soundFx.play("correct");
      advanceTutorialStep("interaction");
    }
  }
}

function onTutorialCoachTalked() {
  if (!tutorialActive || !tutorialSession || tutorialSession.stepId !== "interaction") return;
  quests.completeObjective("talk-coach");
  learning.completeTutorialStep("interaction");
  soundFx.play("correct");
  advanceTutorialStep("mission");
}

function checkTutorialPauseInventoryDone() {
  if (!tutorialActive || !tutorialSession || tutorialSession.stepId !== "pauseInventory") return;
  if (tutorialSession.inventoryDone && tutorialSession.pauseDone && !paused && !inventoryOpen) {
    completeTutorialSession();
  }
}

function completeTutorialSession() {
  if (!tutorialActive) return;
  learning.finishTutorial();
  soundFx.play("complete");
  saveProgress(false);
  exitTutorialMode(false);
  if (learningUI) learningUI.openCompletion();
}

function updateTutorialBanner() {
  if (!tutorialActive || !tutorialSession) {
    ui.hideTutorialBanner();
    return;
  }
  const step = TUTORIAL_STEPS.find(item => item.id === tutorialSession.stepId);
  if (!step) return;
  const instruction = ui.touchDevice ? step.touchInstruction : step.desktopInstruction;
  let checks = [];
  if (step.id === "movement") {
    checks = [
      { label: "Up", done: tutorialSession.dirs.up },
      { label: "Down", done: tutorialSession.dirs.down },
      { label: "Left", done: tutorialSession.dirs.left },
      { label: "Right", done: tutorialSession.dirs.right }
    ];
  } else if (step.id === "store") {
    checks = [
      { label: "Open Store", done: tutorialSession.storeOpened },
      { label: "Close Store after viewing", done: false }
    ];
  } else if (step.id === "pauseInventory") {
    checks = [
      { label: "Open & Close Items", done: tutorialSession.inventoryDone },
      { label: "Pause & Resume Menu", done: tutorialSession.pauseDone }
    ];
  }
  ui.showTutorialBanner(step, instruction, checks);
}

function saveProgress(showMessage = true) {
  if (!mainQuests || !sideQuests || !mainInventory || !securityStore) return false;
  const state = mainQuests.saveState();
  const savePosition = tutorialActive && savedMainPlayer
    ? { x: savedMainPlayer.x, y: savedMainPlayer.y }
    : { x: player.x, y: player.y };
  const saveDirection = tutorialActive && savedMainPlayer
    ? savedMainPlayer.direction
    : player.direction;
  const save = {
    version: 3,
    ...state,
    storyStarted: hasStoryProgress(state),
    position: savePosition,
    direction: saveDirection,
    inventoryItems: mainInventory.ids,
    shop: securityStore.saveState(),
    sideQuests: sideQuests.saveState(),
    unlockedLocations,
    learning: learning ? learning.saveState() : {},
    contextualTutorial: contextualTutorial ? contextualTutorial.saveState() : {}
  };
  const serialized = JSON.stringify(save);
  let browserSaved = false;
  try {
    localStorage.setItem(SAVE_KEY, serialized);
    browserSaved = true;
  } catch (error) {
    console.error("Unable to save game progress.", error);
    if (!window.insiderAlertNative || !window.insiderAlertNative.isNative) {
      if (showMessage) ui.showToast("Save failed. Check this browser's storage settings.", { type: "danger" });
    }
  }
  const nativeStorage = window.insiderAlertNative;
  const nativeWrite = persistNativeSave(serialized);
  if (browserSaved || (nativeStorage && nativeStorage.isNative)) {
    ui.showContinue(hasStoryProgress(save), getContinueSummary(save));
  }
  if (showMessage) {
    if (nativeStorage && nativeStorage.isNative) {
      nativeWrite.then(saved => {
        if (saved) ui.showToast("Progress saved on this device.", { type: "success" });
      });
    } else if (browserSaved) {
      ui.showToast("Progress saved on this device.");
    }
  }
  return browserSaved || Boolean(nativeStorage && nativeStorage.isNative);
}

async function startStoryModeFromLearning() {
  requestLandscapeOrientation();
  if (startupPromise) await startupPromise;
  const saved = await loadSavedProgress();
  if (saved && hasStoryProgress(saved)) {
    await continueGame();
    return;
  }
  if (tutorialActive) exitTutorialMode(false);
  player.x = startPosition.x;
  player.y = startPosition.y;
  player.direction = "down";
  player.animationTime = 0;
  lastRoom = "";
  unlockedLocations = [...allOfficeLocations];
  const preservedLearning = learning ? learning.saveState() : {};
  const preservedShop = securityStore ? securityStore.saveState() : {};
  const preservedScore = mainQuests ? mainQuests.score : 0;
  initializeSystems({
    missionSetVersion: 3,
    score: preservedScore,
    shop: preservedShop,
    learning: preservedLearning
  });
  soundFx.unlock();
  beginGame();
  openColdOpen();
  saveProgress(false);
}

async function startNewGame() {
  requestLandscapeOrientation();
  if (startupPromise) await startupPromise;
  if (tutorialActive) exitTutorialMode(false);
  if (learning && !learning.storyModeUnlocked) {
    ui.showToast("Complete the Learning Center, Knowledge Check, and Tutorial to unlock Story Mode.");
    openLearningCenter("dashboard");
    return;
  }
  const existingSave = await loadSavedProgress();
  if (existingSave && hasStoryProgress(existingSave) &&
      !window.confirm("Start a new Story Mode game? Your Learning Center completion and unlocked cosmetics will be kept, but story chapters will reset.")) {
    return;
  }
  player.x = startPosition.x;
  player.y = startPosition.y;
  player.direction = "down";
  player.animationTime = 0;
  lastRoom = "";
  unlockedLocations = [...allOfficeLocations];
  const preservedLearning = learning ? learning.saveState() : {};
  const preservedShop = securityStore ? securityStore.saveState() : {};
  const preservedScore = existingSave && hasStoryProgress(existingSave)
    ? 0
    : (mainQuests ? mainQuests.score : 0);
  initializeSystems({
    missionSetVersion: 3,
    score: preservedScore,
    shop: preservedShop,
    learning: preservedLearning
  });
  soundFx.unlock();
  beginGame();
  openColdOpen();
  saveProgress(false);
}

async function continueGame() {
  requestLandscapeOrientation();
  if (startupPromise) await startupPromise;
  const saved = await loadSavedProgress();
  if (!saved || !hasStoryProgress(saved)) {
    ui.showToast("No saved story progress was found.");
    ui.showContinue(false);
    return;
  }
  if (tutorialActive) exitTutorialMode(false);
  player.x = saved.position.x;
  player.y = saved.position.y;
  if (mainWorld.isBlocked(player)) {
    player.x = startPosition.x;
    player.y = startPosition.y;
  }
  player.direction = ["up", "down", "left", "right"].includes(saved.direction)
    ? saved.direction : "down";
  lastRoom = "";
  initializeSystems(saved);
  if (learning.storyModeUnlocked && !(saved.learning && saved.learning.storyModeUnlocked === true)) {
    saveProgress(false);
  }
  soundFx.unlock();
  beginGame();
  if (!mainQuests.storyIntroSeen) openStoryIntro();
}

function returnToTitle() {
  if (tutorialActive) {
    saveProgress(false);
    exitTutorialMode(false);
    return;
  }
  if (!running) return;
  saveProgress(false);
  running = false;
  paused = false;
  inventoryOpen = false;
  journalOpen = false;
  finalResultsOpen = false;
  missionCompleteOpen = false;
  emergencyAlertOpen = false;
  storyIntroOpen = false;
  keys.clear();
  resetJoystick();
  securityStore.close();
  sideQuestUI.close();
  closeSettings();
  dialogue.close();
  ui.hideInventory();
  ui.hideStoryIntro();
  ui.hideJournal();
  ui.hideMissionComplete();
  ui.hideEmergencyAlert();
  ui.hideResults();
  ui.hideMissionNotification();
  ui.hideTutorialBanner();
  ui.showMainMenu();
  const mainState = mainQuests.saveState();
  ui.showContinue(hasStoryProgress(mainState), getContinueSummary(mainState));
  ui.updateLearningMenuState(learning.storyModeUnlocked, learning.overallProgressPercent);
}

async function exitGame() {
  const nativeRuntime = window.insiderAlertNative;
  if (nativeRuntime && nativeRuntime.isNative && nativeRuntime.exitApp) {
    try {
      await nativeRuntime.exitApp();
    } catch (error) {
      console.error("Unable to exit the native application.", error);
      ui.showToast("The application could not be closed.");
    }
    return;
  }
  ui.showToast("Close this browser tab to exit the game.");
}

function beginGame() {
  securityStore.close();
  sideQuestUI.close();
  closeSettings();
  running = true;
  paused = false;
  inventoryOpen = false;
  journalOpen = false;
  finalResultsOpen = false;
  missionCompleteOpen = false;
  emergencyAlertOpen = false;
  storyIntroOpen = false;
  dialogue.close();
  ui.hideInventory();
  ui.hideStoryIntro();
  ui.hideJournal();
  ui.hideResults();
  ui.hideMissionComplete();
  ui.hideEmergencyAlert();
  ui.hideMissionNotification();
  ui.showGame();
  ui.renderQuest(quests);
  ui.setScore(quests.score);
  updateCamera(true);
  updateNavigation();
  canvas.focus({ preventScroll: true });
  if (!quests.activeMission) {
    finalResultsOpen = true;
    paused = true;
    ui.showResults(quests);
  } else if (quests.emergencyStage === "alert") {
    emergencyAlertOpen = true;
    paused = true;
    ui.showEmergencyAlert();
  } else if (quests.completedMissions.includes(2) && quests.emergencyStage === "none") {
    quests.triggerEmergency();
  }
}

function openColdOpen() {
  if (!running) return;
  coldOpenOpen = true;
  paused = true;
  keys.clear();
  resetJoystick();
  ui.showColdOpen();
  soundFx.playAlertAlarm();
  window.clearTimeout(coldOpenTimer);
  coldOpenTimer = window.setTimeout(() => {
    closeColdOpen();
  }, 5500);
}

function closeColdOpen() {
  if (!coldOpenOpen) return;
  window.clearTimeout(coldOpenTimer);
  coldOpenTimer = null;
  coldOpenOpen = false;
  paused = false;
  ui.hideColdOpen();
  if (quests) quests.markStoryIntroSeen();
  ui.showMissionNotification("SECURITY ALERT · REPORT TO PRIYA IN THE SECURITY OFFICE");
  saveProgress(false);
}

function openStoryIntro(force = false) {
  if (!force && (!running || quests.storyIntroSeen)) return;
  storyIntroOpen = true;
  if (running) paused = true;
  keys.clear();
  resetJoystick();
  ui.showStoryIntro();
  soundFx.play("mission");
}

function closeStoryIntro() {
  if (!storyIntroOpen) return;
  storyIntroOpen = false;
  if (running) paused = false;
  ui.hideStoryIntro();
  if (quests) {
    quests.markStoryIntroSeen();
    saveProgress(false);
  }
}

function skipContextualTutorial() {
  if (!contextualTutorial) return;
  contextualTutorial.skipAll();
  ui.hideTutorialBanner();
  ui.showToast("Tutorial hints skipped.", { type: "info" });
  saveProgress(false);
}

function continueFromMissionComplete() {
  if (!missionCompleteOpen) return;
  missionCompleteOpen = false;
  ui.hideMissionComplete();
  paused = false;
  if (quests.completedMissions.includes(2) && quests.emergencyStage === "none") {
    quests.triggerEmergency();
  }
  saveProgress(false);
}

function togglePause() {
  if (!running || storyIntroOpen || finalResultsOpen || missionCompleteOpen || emergencyAlertOpen) return;
  if (securityStore.isOpen) {
    securityStore.close();
    return;
  }
  if (sideQuestUI.isOpen) {
    sideQuestUI.close();
    return;
  }
  if (settingsOpen) {
    closeSettings();
    return;
  }
  if (dialogue.isOpen && (quests.pendingDecision || quests.emergencyStage === "decision")) return;
  if (dialogue.isOpen) dialogue.close();
  if (inventoryOpen) {
    closeInventory();
  }
  if (journalOpen) {
    journalOpen = false;
    ui.hideJournal();
  }
  paused = !paused;
  if (paused) {
    keys.clear();
    resetJoystick();
    if (tutorialActive && tutorialSession && tutorialSession.stepId === "pauseInventory") {
      tutorialSession.pauseOpened = true;
    }
    ui.showPause(togglePause);
    saveProgress(false);
  } else {
    ui.hidePause();
    if (tutorialActive && tutorialSession && tutorialSession.stepId === "pauseInventory" &&
        tutorialSession.pauseOpened) {
      tutorialSession.pauseDone = true;
      updateTutorialBanner();
      checkTutorialPauseInventoryDone();
    }
  }
}

function openInventory() {
  if (!running || paused || securityStore.isOpen || sideQuestUI.isOpen ||
      dialogue.isOpen || finalResultsOpen || settingsOpen ||
      (learningUI && learningUI.isOpen)) return;
  if (contextualTutorial && !tutorialActive) contextualTutorial.markLearned("inventory");
  inventoryOpen = true;
  keys.clear();
  resetJoystick();
  if (tutorialActive && tutorialSession && tutorialSession.stepId === "pauseInventory") {
    tutorialSession.inventoryOpened = true;
  }
  inventory.render();
  ui.showInventory();
}

function closeInventory() {
  inventoryOpen = false;
  ui.hideInventory();
  if (tutorialActive && tutorialSession && tutorialSession.stepId === "pauseInventory" &&
      tutorialSession.inventoryOpened) {
    tutorialSession.inventoryDone = true;
    updateTutorialBanner();
    checkTutorialPauseInventoryDone();
  }
}

function openJournal() {
  if (!running || paused || securityStore.isOpen || sideQuestUI.isOpen ||
      dialogue.isOpen || finalResultsOpen || settingsOpen ||
      (learningUI && learningUI.isOpen)) return;
  if (contextualTutorial && !tutorialActive) contextualTutorial.markLearned("journal");
  journalOpen = true;
  keys.clear();
  resetJoystick();
  ui.renderJournal(mainQuests);
  ui.showJournal();
}

function closeJournal() {
  journalOpen = false;
  ui.hideJournal();
}

function handleNativeBackButton() {
  if (learningUI && learningUI.isOpen) {
    learningUI.close();
    return false;
  }
  if (storyIntroOpen) {
    ui.showToast("Complete the story briefing before beginning the investigation.");
    return false;
  }
  if (securityStore && securityStore.isOpen) {
    securityStore.close();
    return false;
  }
  if (sideQuestUI && sideQuestUI.isOpen) {
    sideQuestUI.close();
    return false;
  }
  if (settingsOpen) {
    closeSettings();
    return false;
  }
  if (dialogue.isOpen) {
    if (quests.pendingDecision || quests.emergencyStage === "decision") {
      ui.showToast("Continue the security feedback before leaving this decision.");
    } else {
      dialogue.close();
    }
    return false;
  }
  if (inventoryOpen) {
    closeInventory();
    return false;
  }
  if (journalOpen) {
    closeJournal();
    return false;
  }
  if (emergencyAlertOpen) {
    ui.showToast("Review the security alert before continuing.");
    return false;
  }
  if (missionCompleteOpen) {
    continueFromMissionComplete();
    return false;
  }
  if (finalResultsOpen) {
    finalResultsOpen = false;
    paused = false;
    ui.hideResults();
    ui.hideMissionNotification();
    return false;
  }
  if (running && !paused) {
    togglePause();
    return false;
  }
  return window.confirm("Exit INSIDER ALERT?");
}

async function handleNativeAppState(isActive) {
  if (!isActive) {
    appActive = false;
    if (animationFrameId !== null) {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }
    lifecycleWasPaused = paused;
    if (running && !paused) {
      paused = true;
      keys.clear();
      resetJoystick();
    }
    saveProgress(false);
    await nativeSaveQueue;
    return;
  }

  appActive = true;
  lastTime = performance.now();
  if (running && !lifecycleWasPaused) paused = false;
  soundFx.unlock();
  startLoop();
}

function toggleSound() {
  const muted = soundFx.toggleMuted(true);
  document.querySelectorAll(".sound-toggle").forEach(button => {
    button.textContent = muted ? "Sound: Off" : "Sound: On";
    button.setAttribute("aria-pressed", String(muted));
  });
  savePreferences();
}

function readPreferences() {
  const defaultPreferences = {
    volume: 0.4,
    muted: false,
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches
  };
  try {
    const stored = localStorage.getItem(PREFERENCES_KEY);
    if (!stored) return defaultPreferences;
    const preferences = JSON.parse(stored);
    return {
      volume: Number.isFinite(preferences.volume)
        ? Math.max(0, Math.min(1, preferences.volume))
        : defaultPreferences.volume,
      muted: typeof preferences.muted === "boolean"
        ? preferences.muted
        : localStorage.getItem(SOUND_STORAGE_KEY) === "1",
      reducedMotion: typeof preferences.reducedMotion === "boolean"
        ? preferences.reducedMotion
        : defaultPreferences.reducedMotion
    };
  } catch (error) {
    console.warn("Accessibility preferences could not be loaded.", error);
    return defaultPreferences;
  }
}

function savePreferences() {
  const volume = Number(document.getElementById("volume-slider").value);
  const reducedMotion = document.getElementById("reduced-motion-toggle").checked;
  try {
    localStorage.setItem(PREFERENCES_KEY, JSON.stringify({
      volume,
      muted: soundFx.muted,
      reducedMotion
    }));
  } catch (error) {
    console.error("Accessibility preferences could not be saved.", error);
    ui.showToast("Preferences could not be saved in this browser.");
  }
}

function initializePreferences() {
  const preferences = readPreferences();
  const volumeSlider = document.getElementById("volume-slider");
  const reducedMotionToggle = document.getElementById("reduced-motion-toggle");
  const volumeValue = document.getElementById("volume-value");
  volumeSlider.value = String(preferences.volume);
  volumeValue.value = Math.round(preferences.volume * 100) + "%";
  reducedMotionToggle.checked = preferences.reducedMotion;
  soundFx.setVolume(preferences.volume);
  soundFx.muted = preferences.muted;
  document.documentElement.classList.toggle("reduce-motion", preferences.reducedMotion);
  document.querySelectorAll(".sound-toggle").forEach(button => {
    button.textContent = preferences.muted ? "Sound: Off" : "Sound: On";
    button.setAttribute("aria-pressed", String(preferences.muted));
  });
}

function findNearbyNpc(targetX, targetY) {
  if (targetX !== undefined) {
    const tapped = npcs.find(npc =>
      Math.hypot(targetX - (npc.x + npc.w / 2), targetY - (npc.y + npc.h / 2)) <= 31
    );
    return tapped && tapped.distanceTo(player) <= 68 ? tapped : null;
  }
  let nearest = null;
  let distance = 62;
  for (const npc of npcs) {
    const nextDistance = npc.distanceTo(player);
    if (nextDistance < distance) {
      nearest = npc;
      distance = nextDistance;
    }
  }
  return nearest;
}

function interactAt(targetX, targetY) {
  if (!running || paused || inventoryOpen || journalOpen ||
      securityStore.isOpen || sideQuestUI.isOpen || settingsOpen ||
      (learningUI && learningUI.isOpen) || dialogue.isOpen) return;
  const npc = findNearbyNpc(targetX, targetY);
  const object = world.getNearbyObject(player, targetX, targetY);
  const playerCenter = { x: player.x + player.w / 2, y: player.y + player.h / 2 };
  let objectDistance = Infinity;
  if (object) {
    if (Number.isFinite(object.w) && Number.isFinite(object.h)) {
      const closestX = Math.max(object.x, Math.min(playerCenter.x, object.x + object.w));
      const closestY = Math.max(object.y, Math.min(playerCenter.y, object.y + object.h));
      objectDistance = Math.hypot(playerCenter.x - closestX, playerCenter.y - closestY);
    } else {
      objectDistance = Math.hypot(
        playerCenter.x - (object.x + 17),
        playerCenter.y - (object.y + 17)
      );
    }
  }
  if (npc && (targetX !== undefined || !object || npc.distanceTo(player) <= objectDistance)) {
    soundFx.play("interact");
    keys.clear();
    resetJoystick();
    if (npc.id === "security-store-attendant") {
      securityStore.open();
      return;
    }
    if (npc.sideQuestId) {
      sideQuests.discover(npc.sideQuestId);
      openSideQuestMenu(npc.sideQuestId);
      return;
    }
    dialogue.openNpc(npc);
    return;
  }
  if (targetX !== undefined) {
    const tappedNpc = npcs.find(person =>
      Math.hypot(targetX - (person.x + person.w / 2), targetY - (person.y + person.h / 2)) <= 31
    );
    if (tappedNpc) {
      ui.showToast("Move closer to talk to " + tappedNpc.name + ".");
      return;
    }
  }

  if (!object) {
    ui.showToast("Move closer to an employee or marked office record.");
    return;
  }
  if (object.id === "security-dashboard" && quests.emergencyStage === "investigate") {
    soundFx.play("interact");
    keys.clear();
    resetJoystick();
    dialogue.openEmergencyChallenge();
    return;
  }
  if (object.sideQuestId) {
    sideQuests.discover(object.sideQuestId);
    if (sideQuests.getStatus(object.sideQuestId) === "active") {
      sideQuests.inspect(object.sideQuestId, object.id);
    }
    openSideQuestMenu(object.sideQuestId);
    return;
  }
  const mission = quests.activeMission;
  if (mission && object.id === mission.challengeObjectId && quests.canStartChallenge()) {
    soundFx.play("interact");
    keys.clear();
    resetJoystick();
    if (tutorialActive) {
      dialogue.openCustomChallenge(TUTORIAL_CHALLENGE, () => {
        quests.finishChallenge();
      });
    } else {
      dialogue.openChallenge();
    }
    return;
  }

  const target = object.id ? object : {
    ...object,
    name: world.getObjectTypeName(object),
    description: world.getObjectDescription(object)
  };
  soundFx.play("interact");
  keys.clear();
  resetJoystick();
  dialogue.openObject(target, inspected => {
    const next = quests.getNextObjective();
    if (next && next.objectId === inspected.id) {
      const completed = quests.completeObjective(next.id);
      if (completed && inspected.itemId) inventory.collect(inspected.itemId);
      else if (!completed) ui.showToast("Complete the earlier mission objectives first.");
    }
  });
}

function updateJoystick(event) {
  const joystick = document.getElementById("joystick");
  const knob = document.getElementById("joystick-knob");
  const rect = joystick.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  const radius = rect.width * 0.32;
  let dx = event.clientX - centerX;
  let dy = event.clientY - centerY;
  const distance = Math.hypot(dx, dy);
  if (distance > radius) {
    dx = (dx / distance) * radius;
    dy = (dy / distance) * radius;
  }
  const normalizedX = dx / radius;
  const normalizedY = dy / radius;
  const deadZone = 0.12;
  touchInput.x = Math.abs(normalizedX) < deadZone ? 0 : normalizedX;
  touchInput.y = Math.abs(normalizedY) < deadZone ? 0 : normalizedY;
  knob.style.transform = "translate(" + dx + "px, " + dy + "px)";
}

function resetJoystick() {
  joystickPointerId = null;
  touchInput.x = 0;
  touchInput.y = 0;
  document.getElementById("joystick-knob").style.transform = "translate(0, 0)";
}

function installJoystick() {
  const joystick = document.getElementById("joystick");
  joystick.addEventListener("pointerdown", event => {
    if (!running || paused || inventoryOpen || journalOpen ||
        sideQuestUI.isOpen || settingsOpen || joystickPointerId !== null) return;
    event.preventDefault();
    joystickPointerId = event.pointerId;
    joystick.setPointerCapture(event.pointerId);
    updateJoystick(event);
  });
  joystick.addEventListener("pointermove", event => {
    if (event.pointerId === joystickPointerId) {
      event.preventDefault();
      updateJoystick(event);
    }
  });
  const release = event => {
    if (event.pointerId === joystickPointerId) resetJoystick();
  };
  joystick.addEventListener("pointerup", release);
  joystick.addEventListener("pointercancel", release);
  joystick.addEventListener("lostpointercapture", release);
}

function bindTouchButton(id, callback) {
  const button = document.getElementById(id);
  button.addEventListener("pointerdown", event => {
    event.preventDefault();
    if (typeof button.setPointerCapture === "function") {
      button.setPointerCapture(event.pointerId);
    }
    button.classList.add("is-pressed");
  });
  const release = event => {
    event.preventDefault();
    button.classList.remove("is-pressed");
    if (event.type !== "pointercancel" && event.type !== "lostpointercapture") callback();
  };
  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("lostpointercapture", release);
  button.addEventListener("click", event => {
    if (event.detail === 0) callback();
  });
}

window.addEventListener("keydown", event => {
  soundFx.unlock();
  const key = event.key.toLowerCase();
  if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright", " ", "i", "e"].includes(key)) {
    event.preventDefault();
  }
  if (key === "escape") {
    if (learningUI && learningUI.isOpen) learningUI.close();
    else if (storyIntroOpen) ui.showToast("Complete the story briefing before beginning the investigation.");
    else if (emergencyAlertOpen) ui.showToast("Review the security alert before continuing.");
    else if (missionCompleteOpen) continueFromMissionComplete();
    else if (securityStore && securityStore.isOpen) securityStore.close();
    else if (sideQuestUI && sideQuestUI.isOpen) sideQuestUI.close();
    else if (settingsOpen) closeSettings();
    else if (dialogue.isOpen && !quests.pendingDecision &&
        quests.emergencyStage !== "decision") dialogue.close();
    else if (inventoryOpen) closeInventory();
    else if (journalOpen) closeJournal();
    else togglePause();
    return;
  }
  if ((sideQuestUI && sideQuestUI.isOpen) || (learningUI && learningUI.isOpen) || settingsOpen) return;
  if (key === "i") {
    if (inventoryOpen) closeInventory();
    else openInventory();
    return;
  }
  if (key === "e") {
    interactAt();
    return;
  }
  keys.add(key);
});

window.addEventListener("keyup", event => {
  keys.delete(event.key.toLowerCase());
});

canvas.addEventListener("pointerdown", event => {
  if (!ui.touchDevice || !running || paused || inventoryOpen || journalOpen ||
      securityStore.isOpen || sideQuestUI.isOpen || settingsOpen ||
      (learningUI && learningUI.isOpen) || dialogue.isOpen) return;
  const rect = canvas.getBoundingClientRect();
  const targetX = event.clientX - rect.left + camera.x;
  const targetY = event.clientY - rect.top + camera.y;
  const tappedNpc = npcs.some(npc =>
    Math.hypot(targetX - (npc.x + npc.w / 2), targetY - (npc.y + npc.h / 2)) <= 31
  );
  const tappedObject = world.getNearbyObject(player, targetX, targetY);
  if (tappedNpc || tappedObject) interactAt(targetX, targetY);
});

document.getElementById("learning-center-button").addEventListener("click", () => {
  openLearningCenter("dashboard");
});
document.getElementById("tutorial-exit-button").addEventListener("click", () => {
  exitTutorialMode(true);
});
document.getElementById("start-button").addEventListener("click", () => {
  void startNewGame();
});
document.getElementById("story-intro-continue").addEventListener("click", closeStoryIntro);
document.getElementById("cold-open-skip-button").addEventListener("click", closeColdOpen);
const mainMenuStoryButton = document.getElementById("main-menu-story-button");
if (mainMenuStoryButton) {
  mainMenuStoryButton.addEventListener("click", () => openStoryIntro(true));
}
document.getElementById("pause-story-button").addEventListener("click", () => openStoryIntro(true));
document.getElementById("quest-tracker-toggle").addEventListener("click", openJournal);
document.getElementById("tutorial-skip-button").addEventListener("click", skipContextualTutorial);
document.getElementById("continue-button").addEventListener("click", () => {
  void continueGame();
});
document.getElementById("resume-button").addEventListener("click", togglePause);
document.getElementById("pause-close-button").addEventListener("click", togglePause);
document.getElementById("save-button").addEventListener("click", () => saveProgress(true));
document.getElementById("shop-button").addEventListener("click", () => {
  if (!running || paused || securityStore.isOpen || sideQuestUI.isOpen ||
      dialogue.isOpen || settingsOpen) return;
  openStore();
});
document.getElementById("inventory-hud-button").addEventListener("click", openInventory);
document.getElementById("pause-hud-button").addEventListener("click", togglePause);
document.getElementById("main-menu-shop-button").addEventListener("click", openStore);
document.getElementById("pause-shop-button").addEventListener("click", openStore);
document.getElementById("main-menu-side-quests-button").addEventListener("click", () => {
  openSideQuestMenu();
});
document.getElementById("pause-side-quests-button").addEventListener("click", () => {
  openSideQuestMenu();
});
document.getElementById("settings-button").addEventListener("click", openSettings);
document.getElementById("settings-close-button").addEventListener("click", closeSettings);
document.getElementById("settings-return-button").addEventListener("click", closeSettings);
document.getElementById("exit-button").addEventListener("click", () => {
  void exitGame();
});
document.getElementById("title-button").addEventListener("click", returnToTitle);
document.getElementById("restart-button").addEventListener("click", () => {
  void startNewGame();
});
document.getElementById("inventory-close-button").addEventListener("click", closeInventory);
document.getElementById("journal-button").addEventListener("click", openJournal);
document.getElementById("journal-close-button").addEventListener("click", closeJournal);
document.querySelectorAll(".sound-toggle").forEach(button => {
  button.addEventListener("click", toggleSound);
});
document.getElementById("volume-slider").addEventListener("input", event => {
  const volume = Number(event.currentTarget.value);
  soundFx.setVolume(volume);
  document.getElementById("volume-value").value = Math.round(volume * 100) + "%";
  savePreferences();
});
document.getElementById("reduced-motion-toggle").addEventListener("change", event => {
  const reducedMotion = event.currentTarget.checked;
  document.documentElement.classList.toggle("reduce-motion", reducedMotion);
  savePreferences();
});
document.getElementById("results-close-button").addEventListener("click", () => {
  finalResultsOpen = false;
  paused = false;
  ui.hideResults();
  ui.hideMissionNotification();
});
document.getElementById("mission-continue-button").addEventListener("click", continueFromMissionComplete);
document.getElementById("emergency-acknowledge-button").addEventListener("click", () => {
  if (quests.acknowledgeEmergency()) saveProgress(false);
});
document.getElementById("inventory-panel").addEventListener("pointerdown", event => {
  if (event.target.id === "inventory-panel") closeInventory();
});
document.getElementById("journal-panel").addEventListener("pointerdown", event => {
  if (event.target.id === "journal-panel") closeJournal();
});
bindTouchButton("interact-button", () => interactAt());
bindTouchButton("inventory-button", openInventory);
bindTouchButton("menu-button", togglePause);
installJoystick();

window.addEventListener("resize", () => {
  resizeCanvas();
  if (tutorialActive) updateTutorialBanner();
});
window.addEventListener("orientationchange", () => {
  resizeCanvas();
  if (tutorialActive) updateTutorialBanner();
});
if (window.visualViewport) {
  window.visualViewport.addEventListener("resize", resizeCanvas);
}
window.addEventListener("pagehide", () => {
  if (running) saveProgress(false);
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && running) saveProgress(false);
});

async function initializeApplication() {
  initializePreferences();
  startupPromise = loadSavedProgress();
  const existingSave = await startupPromise;
  initializeSystems(existingSave || {});
  if (learning.storyModeUnlocked &&
      !(existingSave && existingSave.learning && existingSave.learning.storyModeUnlocked === true)) {
    saveProgress(false);
    await nativeSaveQueue;
  }
  const migratedState = mainQuests.saveState();
  ui.showContinue(hasStoryProgress(migratedState), getContinueSummary(migratedState));
  ui.updateLearningMenuState(learning.storyModeUnlocked, learning.overallProgressPercent);
  ui.showMainMenu();
  resizeCanvas();
  startLoop();

  if (window.insiderAlertNative && window.insiderAlertNative.isNative) {
    try {
      await window.insiderAlertNative.initialize({
        handleBackButton: handleNativeBackButton,
        handleAppState: handleNativeAppState
      });
    } catch (error) {
      console.error("Unable to initialize native mobile features.", error);
      ui.showToast("Some native mobile features could not be initialized.");
    }
  }
}

void initializeApplication().catch(error => {
  console.error("Unable to initialize the game.", error);
  ui.showToast("The game could not be initialized.");
});
