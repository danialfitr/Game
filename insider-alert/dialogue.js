const _DIALOGUE_THEME_COLORS = typeof THEME !== "undefined" ? THEME.colors : {
  bg0: "#050b12", bg1: "#07111f", bg2: "#0a1c2b", bg3: "#10263a", bg4: "#153251", bg5: "#1e3d5a",
  text1: "#edf7ff", text2: "#c7dce5", text3: "#a9bdc7",
  accentPrimary: "#54d6c5", accentBright: "#8de9ff", accentLime: "#c8ec64", accentTealDim: "#1d4a48",
  info: "#79d7ff", infoDim: "#315d78", warning: "#ffd34e", danger: "#ff8c76", dangerBg: "#472b32",
  purple: "#d0a4ff", purpleBg: "#34254b"
};

const NPC_DIALOGUE = {
  "it-manager": {
    lines: quests => quests.currentChapter === 5
      ? [
        "The evidence confirms an unauthorized transfer, but the service-account label was stale.",
        "Daniel's remote-work request was delayed. We need to fix that process and restrict project exports."
      ]
      : [
        "Daniel has worked here for years. Monitoring flagged access to confidential project files and a personal USB.",
        "The alert is not a finding. Please preserve the records and verify the work context before reaching a conclusion."
      ],
    choice: "I'll keep the report factual and use the authorized incident channel.",
    item: "security-incident-report"
  },
  "network-admin": {
    lines: quests => {
      const decision = quests.getStoryDecision("initial_response");
      const context = decision && decision.id === "delay"
        ? "Some routine telemetry rotated out before the hold was requested."
        : decision && decision.id === "accuse"
          ? "The team also had to contain an early disclosure before reviewing the records."
          : "The original audit records are held for an authorized review.";
      return [
        "The USB event is followed by a project-archive query from an identity labelled as Daniel.",
        context + " Activity records do not establish who intended what."
      ];
    },
    choice: "I'll compare the records with assigned work and preserve the original evidence.",
    item: "employee-access-report"
  },
  "security-officer": {
    lines: quests => quests.currentChapter === 1
      ? [
        "Welcome to SecureTech, Officer. Monitoring has flagged confidential-file access and a personal USB event.",
        "We have a lead, not a verdict. How should we respond while we verify the facts?"
      ]
      : quests.currentChapter === 5
        ? [
          "The review is complete. Daniel's transfer was unauthorized, but we have no evidence proving harmful intent.",
          "The report must stay factual, confidential, and limited to the people responsible for follow-up."
        ]
        : [
          "The archive service generated a second alert during the review.",
          "Preserve the original records. Authorized responders can apply proportionate restrictions and document every action."
        ],
    choice: "I'll preserve the records and follow the authorized response plan.",
    item: "security-incident-report"
  },
  "hr-manager": {
    lines: quests => quests.currentChapter === 2
      ? [
        "Daniel says he copied project drafts because he expected to continue work at home.",
        "His remote-work request was submitted but not approved before the transfer. That context matters, but it does not authorize personal storage."
      ]
      : [
        "Daniel has cooperated with the interview. The request queue confirms his remote-work request was delayed.",
        "Include verified context, protect his privacy, and follow company policy. Do not promise or assume an outcome."
      ],
    choice: "I'll document verified facts and keep the review confidential.",
    item: "company-security-policy"
  },
  "regular-employee": {
    lines: [
      "Daniel asked me whether he could finish a project task from home. I thought he was waiting for approval.",
      "I did not see what was copied. Please treat my account as context to verify, not proof."
    ],
    choice: "Thanks. I'll record this as an unverified observation."
  },
  "suspicious-employee": {
    lines: [
      "I maintain workstation inventory. The archive service still points to an old owner in one asset record.",
      "I can provide the approved change ticket. I cannot tell from that record who accessed or intended to use the files."
    ],
    choice: "I'll verify the mapping against the approved change record."
  },
  daniel: {
    lines: quests => {
      if (quests.currentChapter === 4) {
        const interview = quests.getStoryDecision("interview_approach");
        const response = interview && interview.id === "accuse"
          ? "I want to answer, but I need the questions to be about what the records show."
          : interview && interview.id === "promise"
            ? "I appreciate the promise, but I know you cannot decide the outcome yourself."
            : "Thanks for hearing me out. I can explain what I requested and what I copied.";
        return [
          "I've worked at SecureTech for six years. I copied project drafts to finish a delayed task at home.",
          "I should have waited for approval. I was not trying to take customer records or hide the transfer.",
          response
        ];
      }
      return [
        "I've worked here for six years. I copied a few project drafts because I thought I could finish the task at home.",
        "I didn't ask before using my personal USB. I understand that was against policy, but I wasn't trying to harm SecureTech."
      ];
    },
    choice: "I'll record your account and compare it with the verified evidence."
  },
  "tutorial-coach": {
    lines: [
      "Welcome to the SecureTech Training Wing! You've already mastered basic movement.",
      "Press E (or tap INTERACT) near staff and marked terminals to gather clues. Next, check your Mission Tracker and inspect the Training Terminal."
    ],
    choice: "Got it! Assign my training mission.",
    item: "training-handbook"
  }
};

class DialogueSystem {
  constructor({ quests, inventory, soundFx = null, onChange = () => {} }) {
    this.quests = quests;
    this.inventory = inventory;
    this.soundFx = soundFx;
    this.onChange = onChange;
    this.panel = document.getElementById("dialogue-panel");
    this.kind = document.getElementById("dialogue-kind");
    this.speaker = document.getElementById("dialogue-speaker");
    this.text = document.getElementById("dialogue-text");
    this.textWrap = document.getElementById("dialogue-text-wrap");
    this.nextIndicator = document.getElementById("dialogue-next-indicator");
    this.logButton = document.getElementById("dialogue-log-button");
    this.logDrawer = document.getElementById("dialogue-log-drawer");
    this.choices = document.getElementById("dialogue-choices");
    this.challengeEvidence = document.getElementById("challenge-evidence");
    this.portrait = document.getElementById("dialogue-portrait");
    this.mode = null;
    this.currentNpc = null;
    this.currentObject = null;
    this.activeChallenge = null;
    this.challengeFeedback = null;
    this.selectedApprovals = new Set();
    this.sequenceOrder = [];
    this.lineIndex = 0;
    this.storyDecisionId = null;
    this.customChallengeHandler = null;
    this.customCompleteCallback = null;

    this.history = [];
    this.chunks = [];
    this.chunkIndex = 0;
    this.charIndex = 0;
    this.typingTimer = null;
    this.isTyping = false;
    this.emphasisTimer = null;
    this.textSpeed = this.loadTextSpeed();

    if (this.textWrap) {
      this.textWrap.addEventListener("click", () => this.advanceOrSkip());
    }
    if (this.logButton) {
      this.logButton.addEventListener("click", () => this.toggleHistoryLog());
    }
    this.handleKeyDown = this.handleKeyDown.bind(this);
    document.addEventListener("keydown", this.handleKeyDown);
  }

  loadTextSpeed() {
    try {
      const saved = typeof localStorage !== "undefined" ? localStorage.getItem("insider-alert-text-speed") : null;
      return ["slow", "normal", "fast", "instant"].includes(saved) ? saved : "normal";
    } catch {
      return "normal";
    }
  }

  setTextSpeed(speed) {
    if (["slow", "normal", "fast", "instant"].includes(speed)) {
      this.textSpeed = speed;
    }
  }

  getCharsPerSecond() {
    return { slow: 22, normal: 45, fast: 85, instant: Infinity }[this.textSpeed] || 45;
  }

  getVoicePitch() {
    if (!this.currentNpc || !this.currentNpc.id) return 420;
    let hash = 0;
    for (let i = 0; i < this.currentNpc.id.length; i++) {
      hash = (hash * 31 + this.currentNpc.id.charCodeAt(i)) % 220;
    }
    return 320 + hash;
  }

  splitIntoChunks(text, maxLen = 140) {
    const clean = String(text || "").trim();
    if (!clean || clean.length <= maxLen) return [clean];
    const words = clean.split(/\s+/);
    const chunks = [];
    let current = "";
    for (const word of words) {
      const candidate = current ? current + " " + word : word;
      if (candidate.length > maxLen && current) {
        chunks.push(current);
        current = word;
      } else {
        current = candidate;
      }
    }
    if (current) chunks.push(current);
    return chunks;
  }

  recordHistory(speaker, text) {
    const clean = String(text || "").trim();
    if (!clean) return;
    const last = this.history[this.history.length - 1];
    if (last && last.speaker === speaker && last.text === clean) return;
    this.history.push({ speaker: speaker || "SYSTEM", text: clean });
    if (this.history.length > 10) this.history.shift();
    this.renderHistoryLog();
  }

  toggleHistoryLog() {
    if (!this.logDrawer || !this.logButton) return;
    const opening = this.logDrawer.classList.contains("hidden");
    this.logDrawer.classList.toggle("hidden", !opening);
    this.logButton.setAttribute("aria-expanded", String(opening));
    if (opening) this.renderHistoryLog();
  }

  renderHistoryLog() {
    if (!this.logDrawer) return;
    this.logDrawer.replaceChildren();
    if (this.history.length === 0) {
      const empty = document.createElement("p");
      empty.className = "dialogue-log-entry";
      empty.textContent = "No dialogue recorded yet.";
      this.logDrawer.appendChild(empty);
      return;
    }
    for (const entry of this.history) {
      const p = document.createElement("p");
      p.className = "dialogue-log-entry";
      const strong = document.createElement("strong");
      strong.textContent = entry.speaker + ": ";
      p.appendChild(strong);
      p.appendChild(document.createTextNode(entry.text));
      this.logDrawer.appendChild(p);
    }
    this.logDrawer.scrollTop = this.logDrawer.scrollHeight;
  }

  stopTypewriter() {
    if (this.typingTimer !== null) {
      window.clearInterval(this.typingTimer);
      this.typingTimer = null;
    }
    this.isTyping = false;
    if (this.portrait) this.portrait.classList.remove("is-talking");
  }

  setDisplayedText(fullText, options = {}) {
    this.stopTypewriter();
    const speakerName = this.speaker ? this.speaker.textContent : "SYSTEM";
    this.recordHistory(speakerName, fullText);
    this.chunks = this.splitIntoChunks(fullText, 140);
    this.chunkIndex = 0;

    if (this.portrait && (options.emphasis || String(fullText).includes("!"))) {
      this.portrait.classList.add("is-emphasis");
      window.clearTimeout(this.emphasisTimer);
      this.emphasisTimer = window.setTimeout(() => {
        if (this.portrait) this.portrait.classList.remove("is-emphasis");
      }, 450);
    }
    this.startChunkTypewriter();
  }

  startChunkTypewriter() {
    this.stopTypewriter();
    const chunk = this.chunks[this.chunkIndex] || "";
    const reducedMotion = typeof document !== "undefined" && document.body &&
      document.body.classList.contains("reduced-motion");
    const cps = this.getCharsPerSecond();
    if (!Number.isFinite(cps) || reducedMotion || chunk.length === 0) {
      this.text.textContent = chunk;
      this.charIndex = chunk.length;
      this.updateNextIndicator();
      return;
    }

    this.charIndex = 0;
    this.text.textContent = "";
    this.isTyping = true;
    if (this.portrait) this.portrait.classList.add("is-talking");
    this.updateNextIndicator();

    const intervalMs = Math.max(12, Math.round(1000 / cps));
    const pitch = this.getVoicePitch();
    this.typingTimer = window.setInterval(() => {
      this.charIndex += 1;
      this.text.textContent = chunk.slice(0, this.charIndex);
      if (this.soundFx && this.charIndex % 3 === 1 && chunk[this.charIndex - 1] !== " ") {
        this.soundFx.playVoiceBlip(pitch);
      }
      if (this.charIndex >= chunk.length) {
        this.stopTypewriter();
        this.updateNextIndicator();
      }
    }, intervalMs);
  }

  updateNextIndicator() {
    if (!this.nextIndicator) return;
    const hasMoreChunks = this.chunkIndex < this.chunks.length - 1;
    this.nextIndicator.classList.toggle("hidden", !this.isTyping && !hasMoreChunks);
  }

  advanceOrSkip() {
    if (!this.isOpen) return;
    const chunk = this.chunks[this.chunkIndex] || "";
    if (this.isTyping) {
      this.stopTypewriter();
      this.text.textContent = chunk;
      this.charIndex = chunk.length;
      this.updateNextIndicator();
      return;
    }
    if (this.chunkIndex < this.chunks.length - 1) {
      this.chunkIndex += 1;
      this.startChunkTypewriter();
      return;
    }
    const buttons = Array.from(this.choices.querySelectorAll("button"));
    if (buttons.length === 1) {
      buttons[0].click();
    } else if (buttons.length > 1) {
      buttons[0].focus();
    }
  }

  handleKeyDown(event) {
    if (!this.isOpen) return;
    const buttons = Array.from(this.choices.querySelectorAll("button:not([disabled])"));
    if (event.key >= "1" && event.key <= "4") {
      const idx = parseInt(event.key, 10) - 1;
      if (buttons[idx]) {
        event.preventDefault();
        buttons[idx].click();
      }
      return;
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (buttons.length === 0) return;
      event.preventDefault();
      const currentIdx = buttons.indexOf(document.activeElement);
      const delta = event.key === "ArrowDown" ? 1 : -1;
      const nextIdx = currentIdx === -1
        ? 0
        : (currentIdx + delta + buttons.length) % buttons.length;
      buttons[nextIdx].focus();
      return;
    }
    if ((event.key === " " || event.key === "Enter") && this.isTyping) {
      event.preventDefault();
      this.advanceOrSkip();
    }
  }

  openNpc(npc) {
    if (!NPC_DIALOGUE[npc.id]) return false;
    this.mode = "npc";
    this.panel.classList.remove("is-correct", "is-incorrect");
    this.currentNpc = npc;
    this.lineIndex = 0;
    this.storyDecisionId = null;
    this.challengeFeedback = null;
    this.clearChallengeEvidence();
    this.drawPortrait(npc);
    this.renderNpcLine();
    this.panel.classList.remove("hidden");
    this.onChange({ type: "dialogue-open" });
    return true;
  }

  renderNpcLine() {
    const data = NPC_DIALOGUE[this.currentNpc.id];
    const next = this.quests.getNextObjective();
    const isMissionConversation = next && next.npcId === this.currentNpc.id;
    const lines = typeof data.lines === "function" ? data.lines(this.quests) : data.lines;
    this.storyDecisionId = isMissionConversation
      ? this.decisionForObjective(next.id) : null;
    this.kind.textContent = this.currentNpc.role.toUpperCase();
    this.speaker.textContent = this.currentNpc.name;
    this.setDisplayedText(lines[this.lineIndex]);
    this.choices.replaceChildren();

    if (this.lineIndex < lines.length - 1) {
      this.addChoice("Continue", () => {
        this.lineIndex += 1;
        this.renderNpcLine();
      });
      return;
    }

    if (this.storyDecisionId) {
      const recorded = this.quests.getStoryDecision(this.storyDecisionId);
      if (recorded) {
        this.setDisplayedText(recorded.consequence);
        this.addChoice("Close conversation", () => this.close());
        return;
      }
      this.renderStoryChoices(data, next, isMissionConversation);
      return;
    }

    const choiceText = isMissionConversation
      ? data.choice
      : this.currentNpc.id === "suspicious-employee"
        ? data.choice
        : "Thanks. I'll keep this information in mind.";
    this.addChoice(choiceText, () =>
      this.finishNpcConversation(data, next, isMissionConversation)
    );
    this.addChoice("End conversation", () => this.close());
  }

  decisionForObjective(objectiveId) {
    return {
      "talk-team-leader": "initial_response",
      "talk-network-admin": "evidence_handling",
      "talk-daniel-final": "interview_approach"
    }[objectiveId] || null;
  }

  renderStoryChoices(data, next, isMissionConversation) {
    const decision = STORY_DECISION_DATA[this.storyDecisionId];
    const promptText = this.storyDecisionId === "initial_response"
      ? "What do you do with the unverified alert?"
      : this.storyDecisionId === "evidence_handling"
        ? "How should the personal device be handled?"
        : "How will you conduct the interview?";
    this.setDisplayedText(promptText, { emphasis: true });
    decision.choices.forEach(choice => {
      this.addChoice(choice.label, () => {
        const recorded = this.quests.recordStoryDecision(this.storyDecisionId, choice.id);
        if (!recorded) return;
        this.kind.textContent = "PLAYER DECISION · " + this.currentNpc.role.toUpperCase();
        this.speaker.textContent = this.currentNpc.name;
        this.setDisplayedText(recorded.consequence);
        this.choices.replaceChildren();
        this.addChoice("Continue", () => {
          this.finishNpcConversation(data, next, isMissionConversation);
        });
      });
    });
    this.addChoice("End conversation", () => this.close());
  }

  finishNpcConversation(data, next, isMissionConversation) {
    const npc = this.currentNpc;
    const updated = isMissionConversation
      ? this.quests.completeObjective(next.id) : false;
    if (data.item) this.inventory.collect(data.item);
    this.close();
    if (isMissionConversation && !updated) {
      this.onChange({ type: "objective-locked" });
    } else {
      this.onChange({ type: "npc-conversation", npc });
    }
  }

  drawPortrait(npc) {
    const context = this.portrait.getContext("2d");
    context.clearRect(0, 0, this.portrait.width, this.portrait.height);
    if (!npc) {
      this.portrait.classList.add("hidden");
      return;
    }
    this.portrait.classList.remove("hidden");
    context.fillStyle = _DIALOGUE_THEME_COLORS.bg2;
    context.fillRect(0, 0, this.portrait.width, this.portrait.height);
    context.fillStyle = npc.hair;
    context.fillRect(26, 13, 44, 18);
    context.fillStyle = npc.skin;
    context.fillRect(29, 23, 38, 35);
    context.fillStyle = npc.shirt;
    context.fillRect(18, 59, 60, 33);
    context.fillStyle = npc.accent;
    context.fillRect(43, 61, 10, 28);
    context.fillStyle = _DIALOGUE_THEME_COLORS.bg2;
    context.fillRect(37, 38, 5, 4);
    context.fillRect(54, 38, 5, 4);
  }

  openObject(object, onInspect) {
    this.mode = "object";
    this.drawPortrait(null);
    this.panel.classList.remove("is-correct", "is-incorrect");
    this.clearChallengeEvidence();
    this.currentObject = object;
    this.kind.textContent = object.name.toUpperCase();
    this.speaker.textContent = object.name;
    this.setDisplayedText(object.description);
    this.choices.replaceChildren();
    this.addChoice("Inspect", () => {
      onInspect(object);
      this.close();
    });
    this.addChoice("Close", () => this.close());
    this.panel.classList.remove("hidden");
    this.onChange({ type: "dialogue-open" });
  }

  openChallenge() {
    if (!this.quests.canStartChallenge()) return false;
    const mission = this.quests.activeMission;
    this.renderChallenge(mission.challenge, false);
    this.onChange({ type: "challenge-open" });
    return true;
  }

  openEmergencyChallenge() {
    if (this.quests.emergencyStage !== "investigate") return false;
    this.renderChallenge(EMERGENCY_CHALLENGE, true);
    this.onChange({ type: "challenge-open" });
    return true;
  }

  openCustomChallenge(challenge, onComplete = () => {}) {
    this.customChallengeHandler = challenge;
    this.customCompleteCallback = onComplete;
    this.renderChallenge(challenge, false);
    this.mode = "tutorial";
    this.speaker.textContent = "Training Challenge";
    this.onChange({ type: "challenge-open" });
    return true;
  }

  renderChallenge(challenge, emergency) {
    this.mode = emergency ? "emergency" : "challenge";
    this.drawPortrait(null);
    this.panel.classList.remove("is-correct", "is-incorrect");
    this.currentObject = null;
    this.activeChallenge = challenge;
    this.challengeFeedback = null;
    this.selectedApprovals.clear();
    this.sequenceOrder = challenge.startOrder ? [...challenge.startOrder] : [];
    this.kind.textContent = challenge.learning.toUpperCase();
    this.speaker.textContent = emergency ? "Emergency Response" : "Security Operations";
    this.setDisplayedText(challenge.scenario);
    this.choices.replaceChildren();
    this.renderChallengeEvidence(challenge);
    if (challenge.mode === "access") this.renderAccessChoices(challenge);
    else if (challenge.mode === "sequence") this.renderSequenceChoices(challenge);
    else challenge.answers.forEach((answer, index) => {
      this.addChoice(answer, () => this.answerChallenge(index));
    });
    this.panel.classList.remove("hidden");
  }

  renderChallengeEvidence(challenge) {
    this.challengeEvidence.replaceChildren();
    const rows = challenge.records || challenge.facts;
    if (rows) {
      const table = document.createElement("table");
      table.className = challenge.records ? "evidence-table" : "facts-table";
      if (challenge.records) {
        const columns = Object.keys(rows[0] || {});
        const header = document.createElement("thead");
        const headerRow = document.createElement("tr");
        columns.forEach(column => {
          const cell = document.createElement("th");
          cell.textContent = column;
          headerRow.appendChild(cell);
        });
        header.appendChild(headerRow);
        table.appendChild(header);
        const body = document.createElement("tbody");
        rows.forEach(row => {
          const tableRow = document.createElement("tr");
          columns.forEach(column => {
            const cell = document.createElement("td");
            cell.textContent = row[column];
            tableRow.appendChild(cell);
          });
          body.appendChild(tableRow);
        });
        table.appendChild(body);
      } else {
        rows.forEach((row, index) => {
          const tableRow = document.createElement("tr");
          row.forEach(value => {
            const cell = document.createElement(index === 0 ? "th" : "td");
            cell.textContent = value;
            tableRow.appendChild(cell);
          });
          table.appendChild(tableRow);
        });
      }
      this.challengeEvidence.appendChild(table);
    }
    if (challenge.employees) {
      const roster = document.createElement("div");
      roster.className = "employee-roster";
      challenge.employees.forEach(employee => {
        const card = document.createElement("article");
        card.className = "employee-card";
        const name = document.createElement("strong");
        name.textContent = employee.name + " · " + employee.role;
        const duties = document.createElement("p");
        duties.textContent = employee.responsibility;
        const request = document.createElement("p");
        request.textContent = "Request: " + employee.request;
        card.append(name, duties, request);
        roster.appendChild(card);
      });
      this.challengeEvidence.appendChild(roster);
    }
    if (challenge.conversation) {
      const conversation = document.createElement("div");
      conversation.className = "ethics-conversation";
      challenge.conversation.forEach(line => {
        const entry = document.createElement("blockquote");
        const speaker = document.createElement("strong");
        speaker.textContent = line.speaker;
        const text = document.createElement("p");
        text.textContent = line.text;
        entry.append(speaker, text);
        conversation.appendChild(entry);
      });
      this.challengeEvidence.appendChild(conversation);
    }
    this.challengeEvidence.classList.toggle("hidden", !this.challengeEvidence.childElementCount);
  }

  renderAccessChoices(challenge) {
    const list = document.createElement("div");
    list.className = "access-decisions";
    challenge.employees.forEach((employee, index) => {
      const row = document.createElement("div");
      row.className = "access-decision";
      const label = document.createElement("span");
      label.textContent = employee.name + " · " + employee.request;
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = "KEEP DENIED";
      button.setAttribute("aria-pressed", "false");
      button.addEventListener("click", () => {
        if (this.selectedApprovals.has(index)) this.selectedApprovals.delete(index);
        else this.selectedApprovals.add(index);
        const approved = this.selectedApprovals.has(index);
        button.textContent = approved ? "APPROVE" : "KEEP DENIED";
        button.setAttribute("aria-pressed", String(approved));
        button.classList.toggle("selected", approved);
      });
      row.append(label, button);
      list.appendChild(row);
    });
    this.choices.appendChild(list);
    this.addChoice("Submit access decisions", () =>
      this.answerChallenge([...this.selectedApprovals].sort((a, b) => a - b))
    );
  }

  renderSequenceChoices(challenge) {
    const renderOrder = () => {
      const list = document.createElement("ol");
      list.className = "sequence-list";
      this.sequenceOrder.forEach((actionId, index) => {
        const action = challenge.actions.find(item => item.id === actionId);
        const row = document.createElement("li");
        const text = document.createElement("span");
        text.textContent = action.text;
        row.appendChild(text);
        for (const [label, offset] of [["Move up", -1], ["Move down", 1]]) {
          const button = document.createElement("button");
          button.type = "button";
          button.textContent = offset < 0 ? "↑" : "↓";
          button.setAttribute("aria-label", label + ": " + action.text);
          button.disabled = index + offset < 0 || index + offset >= this.sequenceOrder.length;
          button.addEventListener("click", () => {
            const target = index + offset;
            [this.sequenceOrder[index], this.sequenceOrder[target]] =
              [this.sequenceOrder[target], this.sequenceOrder[index]];
            renderOrder();
          });
          row.appendChild(button);
        }
        list.appendChild(row);
      });
      const current = this.choices.querySelector(".sequence-list");
      if (current) current.replaceWith(list);
      else this.choices.prepend(list);
    };
    const instruction = document.createElement("p");
    instruction.className = "sequence-instructions";
    instruction.textContent = "Use the arrows to arrange the actions, then submit.";
    this.choices.appendChild(instruction);
    renderOrder();
    this.addChoice("Submit response order", () => this.answerChallenge([...this.sequenceOrder]));
  }

  answerChallenge(answer) {
    if (this.mode === "tutorial" && this.customChallengeHandler) {
      const challenge = this.customChallengeHandler;
      const isCorrect = answer === challenge.correct;
      this.panel.classList.toggle("is-correct", isCorrect);
      this.panel.classList.toggle("is-incorrect", !isCorrect);
      this.kind.textContent = isCorrect
        ? "CORRECT DECISION · TRAINING COMPLETE"
        : "INCORRECT DECISION · TRY AGAIN";
      this.speaker.textContent = isCorrect ? "Good security decision" : "Learning feedback";
      this.text.textContent = isCorrect
        ? challenge.explanation
        : (challenge.consequences && challenge.consequences[answer]) || challenge.explanation;
      this.choices.replaceChildren();
      if (isCorrect) {
        this.addChoice("Continue", () => {
          const callback = this.customCompleteCallback;
          this.close();
          if (callback) callback();
        });
      } else {
        this.addChoice("Try again", () => {
          this.renderChallenge(challenge, false);
          this.mode = "tutorial";
          this.speaker.textContent = "Training Challenge";
        });
      }
      this.onChange({
        type: isCorrect ? "correct-answer" : "incorrect-answer",
        tutorial: true
      });
      return;
    }
    const emergency = this.mode === "emergency";
    const result = emergency
      ? this.quests.answerEmergencyChallenge(answer)
      : this.quests.answerChallenge(answer);
    if (!result) return;
    const mission = this.quests.activeMission;
    this.challengeFeedback = result;
    this.panel.classList.toggle("is-correct", result.isCorrect);
    this.panel.classList.toggle("is-incorrect", !result.isCorrect);
    this.kind.textContent = result.isCorrect
      ? "CORRECT DECISION · +10 SECURITY POINTS"
      : "INCORRECT DECISION · +0 SECURITY POINTS";
    this.speaker.textContent = result.isCorrect ? "Good security decision" : "Learning feedback";
    this.setDisplayedText(result.explanation, { emphasis: !result.isCorrect });
    this.choices.replaceChildren();
    if (result.isCorrect) {
      this.addChoice("Continue", () => {
        if (emergency) {
          if (!this.quests.finishEmergencyDecision()) return;
          this.close();
          return;
        }
        const completion = this.quests.finishChallenge();
        if (!completion) return;
        this.close();
        this.onChange({ type: "challenge-finished", completion });
      });
    } else {
      this.addChoice("Try again", () => this.renderChallenge(this.activeChallenge, emergency));
    }
    this.onChange({
      type: result.isCorrect ? "correct-answer" : "incorrect-answer",
      mission,
      emergency
    });
  }

  addChoice(label, handler) {
    const button = document.createElement("button");
    button.type = "button";
    const num = this.choices.children.length + 1;
    const alreadyPrefixed = /^([1-4]\.|[A-D]\.)\s/.test(label);
    button.textContent = alreadyPrefixed || num > 4 ? label : num + ". " + label;
    button.addEventListener("click", handler);
    this.choices.appendChild(button);
  }

  close() {
    this.stopTypewriter();
    if (this.logDrawer) this.logDrawer.classList.add("hidden");
    if (this.logButton) this.logButton.setAttribute("aria-expanded", "false");
    this.mode = null;
    this.panel.classList.remove("is-correct", "is-incorrect");
    this.currentNpc = null;
    this.currentObject = null;
    this.activeChallenge = null;
    this.storyDecisionId = null;
    this.customChallengeHandler = null;
    this.customCompleteCallback = null;
    this.drawPortrait(null);
    this.clearChallengeEvidence();
    this.panel.classList.add("hidden");
  }

  clearChallengeEvidence() {
    this.challengeEvidence.replaceChildren();
    this.challengeEvidence.classList.add("hidden");
  }

  get isOpen() {
    return !this.panel.classList.contains("hidden");
  }
}
