const _NPC_THEME_COLORS = typeof THEME !== "undefined" ? THEME.colors : {
  bg0: "#050b12", bg1: "#07111f", bg2: "#0a1c2b", bg3: "#10263a", bg4: "#153251", bg5: "#1e3d5a",
  text1: "#edf7ff", text2: "#c7dce5", text3: "#a9bdc7",
  accentPrimary: "#54d6c5", accentBright: "#8de9ff", accentLime: "#c8ec64", accentTealDim: "#1d4a48",
  info: "#79d7ff", infoDim: "#315d78", warning: "#ffd34e", danger: "#ff8c76", dangerBg: "#472b32",
  purple: "#d0a4ff", purpleBg: "#34254b"
};

class NPC {
  constructor(data) {
    Object.assign(this, data);
    this.w = 30;
    this.h = 38;
  }

  distanceTo(player) {
    return Math.hypot(
      player.x + player.w / 2 - (this.x + this.w / 2),
      player.y + player.h / 2 - (this.y + this.h / 2)
    );
  }

  draw(ctx, camera, quests, highlighted, sideQuests) {
    const x = Math.round(this.x - camera.x);
    const y = Math.round(this.y - camera.y);
    const next = quests.getNextObjective();
    const isTarget = next && next.npcId === this.id;
    const sideQuestStatus = this.sideQuestId && sideQuests
      ? sideQuests.getStatus(this.sideQuestId) : "completed";
    const isSideQuestTarget = this.sideQuestId && sideQuestStatus !== "completed";
    ctx.save();
    ctx.translate(x, y);

    ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
    ctx.beginPath();
    ctx.ellipse(15, 36, 13, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = this.hair;
    ctx.fillRect(6, 4, 18, 8);
    ctx.fillStyle = this.skin;
    ctx.fillRect(7, 9, 16, 13);
    ctx.fillStyle = this.shirt;
    ctx.fillRect(4, 21, 22, 14);
    ctx.fillStyle = this.accent;
    ctx.fillRect(13, 21, 5, 13);
    ctx.fillStyle = "#1b2632";
    ctx.fillRect(6, 35, 7, 3);
    ctx.fillRect(18, 35, 7, 3);

    if (highlighted) {
      const pulse = (typeof document !== "undefined" && document.body &&
        document.body.classList.contains("reduced-motion"))
        ? 0.9
        : 0.65 + 0.35 * Math.sin(performance.now() * 0.007);
      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.strokeStyle = _NPC_THEME_COLORS.accentLime;
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, 28, 38);
      ctx.restore();
    }

    const isComplete = quests.wasNpcObjectiveCompleted(this.id);
    const reducedMotion = typeof document !== "undefined" && document.body &&
      document.body.classList.contains("reduced-motion");
    const bounce = !reducedMotion && (isTarget || isSideQuestTarget || this.id === "security-store-attendant")
      ? Math.sin(performance.now() * 0.005 + this.x * 0.04) * 3
      : 0;
    ctx.fillStyle = this.id === "security-store-attendant"
      ? _NPC_THEME_COLORS.accentLime
      : isTarget || isSideQuestTarget ? _NPC_THEME_COLORS.warning : isComplete ? _NPC_THEME_COLORS.accentPrimary : _NPC_THEME_COLORS.info;
    ctx.font = "bold 18px Courier New";
    ctx.textAlign = "center";
    ctx.fillText(
      isTarget || isSideQuestTarget ? "!" :
        isComplete ? "✓" : this.id === "security-store-attendant" ? "$" : "?",
      15,
      -5 + bounce
    );
    ctx.fillStyle = _NPC_THEME_COLORS.text1;
    ctx.font = "10px Courier New";
    ctx.fillText(this.shortName, 15, 51);
    ctx.restore();
  }
}

const NPC_ROSTER = [
  {
    id: "it-manager",
    name: "Leila Morgan",
    role: "IT Manager",
    shortName: "LEILA",
    x: 33 * 48 + 8,
    y: 7 * 48 + 4,
    skin: "#d6b08a",
    hair: "#382b25",
    shirt: "#305f86",
    accent: _NPC_THEME_COLORS.accentBright
  },
  {
    id: "daniel",
    name: "Daniel Ortiz",
    role: "Senior Systems Engineer",
    shortName: "DANIEL",
    x: 20 * 48 + 12,
    y: 7 * 48 + 4,
    skin: "#d6b08a",
    hair: "#382b25",
    shirt: "#725b49",
    accent: "#ffc26b"
  },
  {
    id: "network-admin",
    name: "Aisha Rahman",
    role: "Network Administrator",
    shortName: "AISHA",
    x: 37 * 48 - 30,
    y: 9 * 48,
    skin: "#b87d5c",
    hair: "#251e2b",
    shirt: "#704b8f",
    accent: "#e7b6ff"
  },
  {
    id: "regular-employee",
    name: "Evan Brooks",
    role: "Regular Employee",
    shortName: "EVAN",
    x: 16 * 48,
    y: 7 * 48,
    skin: "#e0b48d",
    hair: "#8a5638",
    shirt: "#42745f",
    accent: "#b3ed8b"
  },
  {
    id: "suspicious-employee",
    name: "Jordan Lee",
    role: "Endpoint Support Technician",
    shortName: "JORDAN",
    x: 22 * 48 - 8,
    y: 11 * 48 + 8,
    skin: "#d29d78",
    hair: "#24242c",
    shirt: "#a6574e",
    accent: "#ffc26b"
  },
  {
    id: "security-officer",
    name: "Priya Nair",
    role: "Security Team Leader",
    shortName: "PRIYA",
    x: 18 * 48 + 5,
    y: 22 * 48,
    skin: "#bd8464",
    hair: "#211b20",
    shirt: "#334e67",
    accent: _NPC_THEME_COLORS.warning
  },
  {
    id: "hr-manager",
    name: "Mira Chen",
    role: "HR Manager",
    shortName: "MIRA",
    x: 8 * 48 - 14,
    y: 18 * 48,
    skin: "#f0c3a0",
    hair: "#583b32",
    shirt: "#5b7d9a",
    accent: "#ffc4dd"
  },
  {
    id: "security-store-attendant",
    name: "Riley Park",
    role: "Security Store Attendant",
    shortName: "STORE",
    x: 8 * 48 + 8,
    y: 6 * 48,
    skin: "#e0b48d",
    hair: "#382b25",
    shirt: "#24665f",
    accent: _NPC_THEME_COLORS.accentLime
  },
  {
    id: "lost-card-employee",
    name: "Morgan Ellis",
    role: "Employee · Lost Card Report",
    shortName: "MORGAN",
    sideQuestId: "lost-access-card",
    x: 5 * 48,
    y: 7 * 48,
    skin: "#d7a47f",
    hair: "#382b25",
    shirt: "#597a9a",
    accent: _NPC_THEME_COLORS.warning
  },
  {
    id: "password-coach",
    name: "Tariq Evans",
    role: "Security Awareness Coach",
    shortName: "TARIQ",
    sideQuestId: "password-awareness",
    x: 30 * 48 + 4,
    y: 8 * 48,
    skin: "#b87d5c",
    hair: "#251e2b",
    shirt: "#704b8f",
    accent: "#e7b6ff"
  },
  {
    id: "confidentiality-employee",
    name: "Sam Rivera",
    role: "Employee · Confidentiality Question",
    shortName: "SAM",
    sideQuestId: "confidentiality-reminder",
    x: 5 * 48,
    y: 18 * 48,
    skin: "#c78f6c",
    hair: "#332b25",
    shirt: "#3d6c68",
    accent: _NPC_THEME_COLORS.accentBright
  }
].map(data => new NPC(data));
