const _WORLD_THEME_COLORS = typeof THEME !== "undefined" ? THEME.colors : {
  bg0: "#050b12", bg1: "#07111f", bg2: "#0a1c2b", bg3: "#10263a", bg4: "#153251", bg5: "#1e3d5a",
  text1: "#edf7ff", text2: "#c7dce5", text3: "#a9bdc7",
  accentPrimary: "#54d6c5", accentBright: "#8de9ff", accentLime: "#c8ec64", accentTealDim: "#1d4a48",
  info: "#79d7ff", infoDim: "#315d78", warning: "#ffd34e", danger: "#ff8c76", dangerBg: "#472b32",
  purple: "#d0a4ff", purpleBg: "#34254b"
};

class World {
  constructor(tileSize = 48) {
    this.tileSize = tileSize;
    this.cols = 44;
    this.rows = 30;
    this.width = this.cols * tileSize;
    this.height = this.rows * tileSize;
    this.obstacles = [];
    this.interactables = [];
    this.rooms = [
      { name: "Reception Area", x: 1, y: 1, w: 10, h: 8 },
      { name: "Open Office", x: 12, y: 1, w: 14, h: 12 },
      { name: "IT Department", x: 27, y: 1, w: 16, h: 10 },
      { name: "Meeting Room", x: 1, y: 11, w: 10, h: 9 },
      { name: "Security Office", x: 12, y: 15, w: 14, h: 14 },
      { name: "Server Room", x: 27, y: 12, w: 16, h: 17 }
    ];
    this.buildLayout();
    this.buildInteractables();
  }

  buildLayout() {
    // Outer walls and structural pillars.
    for (let x = 0; x < this.cols; x++) {
      this.obstacles.push({ x: x * this.tileSize, y: 0, w: this.tileSize, h: this.tileSize, type: "wall" });
      this.obstacles.push({ x: x * this.tileSize, y: (this.rows - 1) * this.tileSize, w: this.tileSize, h: this.tileSize, type: "wall" });
    }
    for (let y = 0; y < this.rows; y++) {
      this.obstacles.push({ x: 0, y: y * this.tileSize, w: this.tileSize, h: this.tileSize, type: "wall" });
      this.obstacles.push({ x: (this.cols - 1) * this.tileSize, y: y * this.tileSize, w: this.tileSize, h: this.tileSize, type: "wall" });
    }

    // Reception desks.
    this.addDeskBlock(2, 4, 3, 1);
    this.addDeskBlock(7, 4, 3, 1);

    // Open-office desks.
    for (const x of [13, 18, 23]) {
      this.addDeskBlock(x, 4, 3, 2);
      this.addDeskBlock(x, 9, 3, 2);
    }

    // IT Department desks and cabinets.
    this.addDeskBlock(29, 4, 4, 2);
    this.addDeskBlock(35, 4, 4, 2);
    this.addDeskBlock(39, 7, 3, 2);

    // Meeting room table and chairs.
    this.addObstacle(3, 14, 6, 3, "table");

    // Security office furniture.
    this.addDeskBlock(14, 18, 4, 2);
    this.addDeskBlock(21, 18, 4, 2);
    this.addObstacle(14, 24, 3, 3, "cabinet");
    this.addObstacle(21, 24, 4, 2, "cabinet");

    // Server racks.
    for (let y = 14; y <= 25; y += 4) {
      this.addObstacle(29, y, 3, 3, "server");
      this.addObstacle(36, y, 3, 3, "server");
      this.addObstacle(40, y, 2, 3, "server");
    }

    // Plants and walls divide the layout visually while preserving corridors.
    for (const [x, y] of [[11, 3], [11, 7], [26, 3], [26, 8], [26, 16], [26, 23]]) {
      this.addObstacle(x, y, 1, 1, "plant");
    }
  }

  addDeskBlock(tileX, tileY, tileW, tileH) {
    this.addObstacle(tileX, tileY, tileW, tileH, "desk");
  }

  addObstacle(tileX, tileY, tileW, tileH, type) {
    this.obstacles.push({
      x: tileX * this.tileSize,
      y: tileY * this.tileSize,
      w: tileW * this.tileSize,
      h: tileH * this.tileSize,
      type
    });
  }

  buildInteractables() {
    this.interactables = [
      {
        id: "workstation-log",
        name: "Daniel's Workstation Audit",
        x: 18 * this.tileSize + 16,
        y: 7 * this.tileSize + 4,
        type: "terminal",
        room: "Open Office",
        itemId: "workstation-access-log",
        description: "The original audit summary records project-file access, a personal USB event, and a nearby archive-service query. Preserve the log; activity alone cannot establish intent."
      },
      {
        id: "usb-terminal",
        name: "Personal USB Evidence Locker",
        x: 35 * this.tileSize + 16,
        y: 7 * this.tileSize + 4,
        type: "usb",
        room: "IT Department",
        itemId: "usb-incident-evidence",
        description: "A personal USB device is sealed under the approved evidence procedure. Its authorization request is missing. Do not open or copy its contents."
      },
      {
        id: "access-report",
        name: "Access Control Console",
        x: 34 * this.tileSize + 8,
        y: 8 * this.tileSize + 4,
        type: "access-card",
        room: "IT Department",
        itemId: "access-control-matrix",
        description: "A fictional access summary links Daniel's project-folder permissions to his engineering duties. Compare scope, approvals, and timestamps; do not infer intent."
      },
      {
        id: "incident-record",
        name: "Incident Response Record",
        x: 23 * this.tileSize + 8,
        y: 22 * this.tileSize + 4,
        type: "document",
        room: "Security Office",
        itemId: "investigation-notes",
        description: "The second alert records a service-account query with a stale owner label. Preserve the original record, request proportionate restrictions through authorized responders, and document escalation."
      },
      {
        id: "security-policy",
        name: "Company Security Policy",
        x: 9 * this.tileSize,
        y: 18 * this.tileSize,
        type: "document",
        room: "Meeting Room",
        itemId: "company-security-policy",
        description: "Company policy requires confidential information to remain in approved systems and to be transferred only through authorized methods."
      },
      {
        id: "security-dashboard",
        name: "Security Operations Dashboard",
        x: 21 * this.tileSize + 8,
        y: 22 * this.tileSize + 4,
        type: "dashboard",
        room: "Security Office",
        itemId: "emergency-alert-record",
        description: "A fictional monitoring alert reports unusual access to a confidential project folder. Its status is unverified; preserve the alert and report it through authorized channels."
      },
      {
        id: "server-room-terminal",
        name: "Server Archive Audit Terminal",
        x: 33 * this.tileSize + 6,
        y: 26 * this.tileSize + 8,
        type: "terminal",
        room: "Server Room",
        itemId: "server-access-summary",
        description: "The fictional archive audit shows a second query under a service identity whose asset owner is outdated. The record is a lead to verify, not proof that Daniel used the account."
      },
      {
        id: "investigation-board",
        name: "Case Timeline Investigation Board",
        x: 9 * this.tileSize,
        y: 17 * this.tileSize + 8,
        type: "document",
        room: "Meeting Room",
        itemId: "case-timeline-discovery",
        description: "A change ticket reveals that an endpoint migration left a stale owner label on the archive service. Daniel did copy project drafts, but the service query cannot be attributed to him. HR's remote-work request was still pending."
      },
      {
        id: "final-findings-report",
        name: "Final Findings Report",
        x: 19 * this.tileSize + 8,
        y: 22 * this.tileSize + 4,
        type: "document",
        room: "Security Office",
        itemId: "final-investigation-report",
        description: "Verified finding: Daniel transferred project drafts to a personal device without authorization. The evidence does not establish malicious intent. The delayed remote-work process and stale service-account mapping require remediation."
      },
      {
        id: "clean-desk-checklist",
        name: "Clean Desk Checklist · Report Desk",
        x: 15 * this.tileSize + 16,
        y: 7 * this.tileSize + 4,
        type: "document",
        room: "Open Office",
        sideQuestId: "clean-desk-policy",
        description: "A fictional confidential report has been left unattended here. Inspect the desk and use the Clean Desk checklist."
      },
      {
        id: "clean-desk-workstation",
        name: "Unattended Workstation",
        x: 20 * this.tileSize + 16,
        y: 7 * this.tileSize + 4,
        type: "terminal",
        room: "Open Office",
        sideQuestId: "clean-desk-policy",
        description: "A fictional workstation is left showing a confidential screen. Inspect it as part of the Clean Desk checklist."
      },
      {
        id: "clean-desk-disposal",
        name: "Document Disposal Station",
        x: 24 * this.tileSize + 16,
        y: 7 * this.tileSize + 4,
        type: "document",
        room: "Open Office",
        sideQuestId: "clean-desk-policy",
        description: "A fictional confidential draft needs secure disposal. Inspect the designated document-disposal station."
      },
      {
        id: "phishing-mail-review",
        name: "Email Review Terminal",
        x: 22 * this.tileSize + 16,
        y: 7 * this.tileSize + 4,
        type: "terminal",
        room: "Open Office",
        sideQuestId: "phishing-detective",
        description: "A training terminal contains fictional email examples. Review sender information and context, then report only messages that are suspicious."
      },
      {
        id: "backup-verification-checklist",
        name: "Backup Verification Checklist",
        x: 36 * this.tileSize + 16,
        y: 2 * this.tileSize + 4,
        type: "document",
        room: "IT Department",
        sideQuestId: "backup-verification",
        description: "A fictional IT checklist is used to verify backup completion, protected copies, recovery tests, and documented follow-up."
      }
    ];
  }

  getRoomName(player) {
    const centerX = player.x + player.w / 2;
    const centerY = player.y + player.h / 2;
    for (const room of this.rooms) {
      const x1 = room.x * this.tileSize;
      const y1 = room.y * this.tileSize;
      const x2 = (room.x + room.w) * this.tileSize;
      const y2 = (room.y + room.h) * this.tileSize;
      if (centerX >= x1 && centerX <= x2 && centerY >= y1 && centerY <= y2) {
        return room.name;
      }
    }
    return "SecureTech Corridor";
  }

  isBlocked(rect) {
    if (rect.x < this.tileSize || rect.y < this.tileSize ||
        rect.x + rect.w > this.width - this.tileSize ||
        rect.y + rect.h > this.height - this.tileSize) {
      return true;
    }
    return this.obstacles.some(obstacle => this.rectsOverlap(rect, obstacle));
  }

  getNearbyObject(player, targetX, targetY) {
    const px = player.x + player.w / 2;
    const py = player.y + player.h / 2;
    let nearest = null;
    let nearestDistance = 62;
    for (const object of this.interactables) {
      if (targetX !== undefined &&
          (targetX < object.x || targetX > object.x + 34 ||
           targetY < object.y || targetY > object.y + 34)) continue;
      const distance = Math.hypot(px - (object.x + 17), py - (object.y + 17));
      if (distance <= nearestDistance) {
        nearest = object;
        nearestDistance = distance;
      }
    }
    if (nearest) return nearest;
    if (targetX !== undefined) return null;

    const validTypes = ["desk", "table", "cabinet", "server"];
    nearest = null;
    nearestDistance = 58;
    for (const obstacle of this.obstacles) {
      if (!validTypes.includes(obstacle.type)) continue;
      if (targetX !== undefined &&
          (targetX < obstacle.x || targetX > obstacle.x + obstacle.w ||
           targetY < obstacle.y || targetY > obstacle.y + obstacle.h)) continue;
      const closestX = Math.max(obstacle.x, Math.min(px, obstacle.x + obstacle.w));
      const closestY = Math.max(obstacle.y, Math.min(py, obstacle.y + obstacle.h));
      const distance = Math.hypot(px - closestX, py - closestY);
      if (distance <= nearestDistance) {
        nearest = obstacle;
        nearestDistance = distance;
      }
    }
    return nearest;
  }

  getObjectDescription(obstacle) {
    if (obstacle.description) return obstacle.description;
    if (obstacle.type === "usb") {
      return "Removable-media station: use only authorized devices and follow approved handling procedures.";
    }
    if (obstacle.type === "access-card") {
      return "Access control console: grant only the narrow permissions required for approved duties.";
    }
    if (obstacle.type === "dashboard") {
      return "Security dashboard: treat alerts as signals to verify, preserve relevant records, and report through authorized channels.";
    }
    if (obstacle.type === "server") {
      return "Server rack: infrastructure equipment in the server room. Access should be limited to authorized staff.";
    }
    if (obstacle.type === "cabinet") {
      return "Office cabinet: a reminder to store company records securely.";
    }
    if (obstacle.type === "table") {
      return "Meeting table: use approved company systems when discussing sensitive information.";
    }
    return "Office workstation: company data should only be accessed for authorized work.";
  }

  getObjectTypeName(obstacle) {
    if (obstacle.name) return obstacle.name;
    if (obstacle.type === "usb") return "USB AUTHORIZATION STATION";
    if (obstacle.type === "access-card") return "ACCESS CONTROL CONSOLE";
    if (obstacle.type === "dashboard") return "SECURITY OPERATIONS DASHBOARD";
    if (obstacle.type === "server") return "SERVER RACK";
    if (obstacle.type === "cabinet") return "SECURE CABINET";
    if (obstacle.type === "table") return "MEETING TABLE";
    return "OFFICE WORKSTATION";
  }

  rectsOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x &&
           a.y < b.y + b.h && a.y + a.h > b.y;
  }

  draw(ctx, camera, quests, sideQuests) {
    ctx.save();
    ctx.translate(-camera.x, -camera.y);
    ctx.fillStyle = "#1a2d38";
    ctx.fillRect(0, 0, this.width, this.height);

    const firstCol = Math.max(0, Math.floor(camera.x / this.tileSize));
    const lastCol = Math.min(this.cols, Math.ceil((camera.x + ctx.canvas.clientWidth) / this.tileSize) + 1);
    const firstRow = Math.max(0, Math.floor(camera.y / this.tileSize));
    const lastRow = Math.min(this.rows, Math.ceil((camera.y + ctx.canvas.clientHeight) / this.tileSize) + 1);
    for (let y = firstRow; y < lastRow; y++) {
      for (let x = firstCol; x < lastCol; x++) {
        const px = x * this.tileSize;
        const py = y * this.tileSize;
        const alternate = (x + y) % 2 === 0;
        ctx.fillStyle = alternate ? "#263e49" : "#233945";
        ctx.fillRect(px, py, this.tileSize, this.tileSize);
        ctx.strokeStyle = "rgba(116, 158, 168, 0.08)";
        ctx.strokeRect(px, py, this.tileSize, this.tileSize);
      }
    }

    this.drawRoomLabels(ctx);
    this.obstacles.forEach(obstacle => {
      if (obstacle.x + obstacle.w >= camera.x &&
          obstacle.x <= camera.x + ctx.canvas.clientWidth &&
          obstacle.y + obstacle.h >= camera.y &&
          obstacle.y <= camera.y + ctx.canvas.clientHeight) {
        this.drawObstacle(ctx, obstacle);
      }
    });
    this.interactables.forEach(object => this.drawInteractable(ctx, object, quests, sideQuests));
    ctx.restore();
  }

  drawInteractable(ctx, object, quests, sideQuests) {
    const palette = {
      terminal: [_WORLD_THEME_COLORS.bg3, _WORLD_THEME_COLORS.accentBright],
      usb: [_WORLD_THEME_COLORS.purpleBg, _WORLD_THEME_COLORS.purple],
      "access-card": [_WORLD_THEME_COLORS.accentTealDim, _WORLD_THEME_COLORS.accentPrimary],
      dashboard: [_WORLD_THEME_COLORS.dangerBg, _WORLD_THEME_COLORS.danger],
      document: ["#574b35", _WORLD_THEME_COLORS.warning]
    };
    const [frameColor, screenColor] = palette[object.type] || palette.document;
    const target = quests && quests.getNextObjective();
    const isTarget = target && target.objectId === object.id;
    const isComplete = quests && quests.wasObjectCompleted(object.id);
    const sideQuestStatus = object.sideQuestId && sideQuests
      ? sideQuests.getStatus(object.sideQuestId) : "completed";
    const isSideQuestTarget = object.sideQuestId && sideQuestStatus !== "completed";
    const mission = quests && quests.activeMission;
    const missionObj = mission && Array.isArray(mission.objectives)
      ? mission.objectives.find(o => o.objectId === object.id)
      : null;
    const isLocked = Boolean(
      missionObj && !isTarget && !isComplete &&
      quests.isObjectiveComplete && !quests.isObjectiveComplete(missionObj.id)
    );

    const now = typeof performance !== "undefined" ? performance.now() : 0;
    const reducedMotion = typeof document !== "undefined" && document.body &&
      document.body.classList.contains("reduced-motion");

    ctx.save();
    if (isComplete && !isTarget && !isSideQuestTarget) {
      ctx.globalAlpha = 0.55;
    } else if (isLocked) {
      ctx.globalAlpha = 0.6;
    }

    ctx.fillStyle = frameColor;
    ctx.fillRect(object.x, object.y, 34, 30);
    ctx.fillStyle = isLocked ? _WORLD_THEME_COLORS.infoDim : screenColor;
    ctx.fillRect(object.x + 4, object.y + 4, 26, 17);
    ctx.fillStyle = "#26343a";
    ctx.fillRect(object.x + 7, object.y + 7, 20, 11);
    ctx.fillStyle = isLocked ? _WORLD_THEME_COLORS.text3 : _WORLD_THEME_COLORS.accentLime;
    ctx.fillRect(object.x + 13, object.y + 24, 7, 3);

    if (isTarget || isSideQuestTarget) {
      const pulse = reducedMotion ? 0.85 : 0.55 + 0.45 * Math.sin(now * 0.006);
      ctx.strokeStyle = _WORLD_THEME_COLORS.warning;
      ctx.lineWidth = 2;
      ctx.globalAlpha = pulse;
      ctx.strokeRect(object.x - 3, object.y - 3, 40, 36);
    } else if (!isComplete && !isLocked) {
      ctx.strokeStyle = _WORLD_THEME_COLORS.info;
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.6;
      ctx.strokeRect(object.x - 1, object.y - 1, 36, 32);
    }
    ctx.restore();

    if (object.discoveryUntil > now) {
      const progress = (object.discoveryUntil - now) / 1100;
      ctx.save();
      ctx.globalAlpha = progress;
      ctx.strokeStyle = _WORLD_THEME_COLORS.accentLime;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(object.x + 17, object.y + 15, 17 + (1 - progress) * 24, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (isLocked) {
      const lx = object.x + 12;
      const ly = object.y - 14;
      ctx.strokeStyle = _WORLD_THEME_COLORS.text3;
      ctx.lineWidth = 2;
      ctx.strokeRect(lx + 2, ly - 4, 6, 5);
      ctx.fillStyle = _WORLD_THEME_COLORS.text3;
      ctx.fillRect(lx, ly, 10, 8);
    } else if (isTarget || isComplete || isSideQuestTarget) {
      const bounce = (isTarget || isSideQuestTarget) && !reducedMotion
        ? Math.sin(now * 0.005) * 2.5 : 0;
      ctx.fillStyle = isComplete && !isTarget && !isSideQuestTarget
        ? _WORLD_THEME_COLORS.accentPrimary : _WORLD_THEME_COLORS.warning;
      ctx.font = "bold 14px Courier New";
      ctx.textAlign = "center";
      ctx.fillText(isComplete && !isTarget && !isSideQuestTarget ? "✓" : "!",
        object.x + 17, object.y - 5 + bounce);
    }
    ctx.textAlign = "start";
  }

  drawRoomLabels(ctx) {
    ctx.fillStyle = "rgba(175, 218, 224, 0.28)";
    ctx.font = "bold 13px Courier New";
    this.rooms.forEach(room => {
      ctx.fillText(
        room.name.toUpperCase(),
        room.x * this.tileSize + 18,
        room.y * this.tileSize + 26
      );
    });
  }

  drawObstacle(ctx, obstacle) {
    if (obstacle.type === "wall") {
      ctx.fillStyle = _WORLD_THEME_COLORS.bg2;
      ctx.fillRect(obstacle.x, obstacle.y, obstacle.w, obstacle.h);
      ctx.fillStyle = "#294657";
      ctx.fillRect(obstacle.x + 4, obstacle.y + 4, obstacle.w - 8, 8);
      return;
    }

    if (obstacle.type === "desk") {
      ctx.fillStyle = "#6f4f36";
      ctx.fillRect(obstacle.x, obstacle.y, obstacle.w, obstacle.h);
      ctx.fillStyle = "#9a7757";
      ctx.fillRect(obstacle.x + 4, obstacle.y + 4, obstacle.w - 8, 10);
      const deskWidth = obstacle.w;
      for (let px = obstacle.x + 12; px < obstacle.x + deskWidth - 8; px += 36) {
        ctx.fillStyle = _WORLD_THEME_COLORS.bg4;
        ctx.fillRect(px, obstacle.y + 18, 24, 16);
        ctx.fillStyle = _WORLD_THEME_COLORS.info;
        ctx.fillRect(px + 3, obstacle.y + 21, 18, 10);
      }
      return;
    }

    if (obstacle.type === "server") {
      ctx.fillStyle = _WORLD_THEME_COLORS.bg0;
      ctx.fillRect(obstacle.x, obstacle.y, obstacle.w, obstacle.h);
      ctx.strokeStyle = "#557484";
      ctx.lineWidth = 3;
      ctx.strokeRect(obstacle.x + 3, obstacle.y + 3, obstacle.w - 6, obstacle.h - 6);
      for (let y = obstacle.y + 12; y < obstacle.y + obstacle.h - 8; y += 22) {
        ctx.fillStyle = _WORLD_THEME_COLORS.accentPrimary;
        ctx.fillRect(obstacle.x + 12, y, 5, 5);
        ctx.fillStyle = _WORLD_THEME_COLORS.accentTealDim;
        ctx.fillRect(obstacle.x + 22, y, obstacle.w - 34, 5);
      }
      return;
    }

    if (obstacle.type === "plant") {
      ctx.fillStyle = "#4d3828";
      ctx.fillRect(obstacle.x + 10, obstacle.y + 28, 28, 16);
      ctx.fillStyle = "#3d9d63";
      ctx.fillRect(obstacle.x + 18, obstacle.y + 8, 12, 24);
      ctx.fillRect(obstacle.x + 8, obstacle.y + 16, 16, 12);
      ctx.fillRect(obstacle.x + 24, obstacle.y + 14, 16, 12);
      return;
    }

    if (obstacle.type === "table") {
      ctx.fillStyle = "#6d5b47";
      ctx.fillRect(obstacle.x, obstacle.y, obstacle.w, obstacle.h);
      ctx.fillStyle = "#a28e70";
      ctx.fillRect(obstacle.x + 5, obstacle.y + 5, obstacle.w - 10, obstacle.h - 10);
      return;
    }

    ctx.fillStyle = "#6d6f72";
    ctx.fillRect(obstacle.x, obstacle.y, obstacle.w, obstacle.h);
    ctx.fillStyle = "#92989a";
    ctx.fillRect(obstacle.x + 6, obstacle.y + 6, obstacle.w - 12, 8);
  }
}

class TutorialWorld extends World {
  constructor(tileSize = 48) {
    super(tileSize);
  }

  buildLayout() {
    this.cols = 16;
    this.rows = 11;
    this.width = this.cols * this.tileSize;
    this.height = this.rows * this.tileSize;
    this.obstacles = [];
    this.rooms = [
      { name: "Training Wing", x: 1, y: 1, w: 14, h: 9 }
    ];

    for (let x = 0; x < this.cols; x++) {
      this.obstacles.push({ x: x * this.tileSize, y: 0, w: this.tileSize, h: this.tileSize, type: "wall" });
      this.obstacles.push({ x: x * this.tileSize, y: (this.rows - 1) * this.tileSize, w: this.tileSize, h: this.tileSize, type: "wall" });
    }
    for (let y = 0; y < this.rows; y++) {
      this.obstacles.push({ x: 0, y: y * this.tileSize, w: this.tileSize, h: this.tileSize, type: "wall" });
      this.obstacles.push({ x: (this.cols - 1) * this.tileSize, y: y * this.tileSize, w: this.tileSize, h: this.tileSize, type: "wall" });
    }

    this.addDeskBlock(3, 3, 3, 1);
    this.addDeskBlock(10, 3, 3, 1);
    this.addObstacle(7, 2, 2, 1, "cabinet");
    this.addObstacle(2, 8, 1, 1, "plant");
    this.addObstacle(13, 8, 1, 1, "plant");
  }

  buildInteractables() {
    this.interactables = [
      {
        id: "training-terminal",
        name: "Training Terminal",
        x: 11 * this.tileSize + 10,
        y: 4 * this.tileSize + 4,
        type: "terminal",
        room: "Training Wing",
        itemId: "training-handbook",
        description: "SecureTech Academy Training Terminal. Inspect this terminal to practice mission objectives and security decision challenges."
      }
    ];
  }
}
