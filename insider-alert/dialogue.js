const NPC_DIALOGUE = {
  "it-manager": {
    lines: [
      "Our audit tools flagged unusual access to confidential employee and customer files.",
      "We also saw removable-media activity. Please document what you find and use the approved incident channel."
    ],
    choice: "I'll investigate and report through the approved process.",
    item: "security-incident-report"
  },
  "network-admin": {
    lines: [
      "The access log shows a burst of file reads shortly before the USB event.",
      "Logs show activity, not intent. Compare the records with authorized work and preserve the original report."
    ],
    choice: "I'll review the access report and keep the evidence intact.",
    item: "employee-access-report"
  },
  "security-officer": {
    lines: [
      "The incident has been escalated to the response team.",
      "Limit further exposure through authorized procedures. Keep evidence unchanged and restrict details to people who need to know."
    ],
    choice: "I'll preserve the records and follow the response plan.",
    item: "investigation-notes"
  },
  "hr-manager": {
    lines: [
      "The employee says the files were copied to finish work at home.",
      "We should hear the facts fairly, protect confidentiality, and follow company policy. Legal outcomes depend on applicable law and circumstances."
    ],
    choice: "I'll apply the policy consistently and keep the matter confidential.",
    item: "company-security-policy"
  },
  "regular-employee": {
    lines: [
      "I noticed Jordan asking whether a personal USB drive could be used at work.",
      "I don't know what was copied. Please treat that as a lead to verify, not as proof."
    ],
    choice: "Thanks. I'll record this as an unverified observation."
  },
  "suspicious-employee": {
    lines: [
      "I copied some files because I thought I would need them to finish work at home.",
      "I didn't ask first. I understand now that confidential files have to stay in approved systems."
    ],
    choice: "I'll document your explanation and refer it through the authorized process."
  }
};

class DialogueSystem {
  constructor({ quests, inventory, onChange = () => {} }) {
    this.quests = quests;
    this.inventory = inventory;
    this.onChange = onChange;
    this.panel = document.getElementById("dialogue-panel");
    this.kind = document.getElementById("dialogue-kind");
    this.speaker = document.getElementById("dialogue-speaker");
    this.text = document.getElementById("dialogue-text");
    this.choices = document.getElementById("dialogue-choices");
    this.challengeEvidence = document.getElementById("challenge-evidence");
    this.mode = null;
    this.currentNpc = null;
    this.currentObject = null;
    this.activeChallenge = null;
    this.challengeFeedback = null;
    this.selectedApprovals = new Set();
    this.sequenceOrder = [];
    this.lineIndex = 0;
  }

  openNpc(npc) {
    this.mode = "npc";
    this.panel.classList.remove("is-correct", "is-incorrect");
    this.currentNpc = npc;
    this.lineIndex = 0;
    this.challengeFeedback = null;
    this.clearChallengeEvidence();
    this.renderNpcLine();
    this.panel.classList.remove("hidden");
    this.onChange({ type: "dialogue-open" });
  }

  renderNpcLine() {
    const data = NPC_DIALOGUE[this.currentNpc.id];
    const next = this.quests.getNextObjective();
    const isMissionConversation = next && next.npcId === this.currentNpc.id;
    this.kind.textContent = this.currentNpc.role.toUpperCase();
    this.speaker.textContent = this.currentNpc.name;
    this.text.textContent = data.lines[this.lineIndex];
    this.choices.replaceChildren();

    if (this.lineIndex < data.lines.length - 1) {
      this.addChoice("Continue", () => {
        this.lineIndex += 1;
        this.renderNpcLine();
      });
      return;
    }

    const choiceText = isMissionConversation
      ? data.choice
      : this.currentNpc.id === "suspicious-employee"
        ? data.choice
        : "Thanks. I'll keep this information in mind.";
    this.addChoice(choiceText, () => {
      let updated = false;
      if (isMissionConversation) {
        updated = this.quests.completeObjective(next.id);
      }
      if (data.item) this.inventory.collect(data.item);
      this.close();
      if (isMissionConversation && !updated) {
        this.onChange({ type: "objective-locked" });
      } else {
        this.onChange({ type: "npc-conversation", npc: this.currentNpc });
      }
    });
    this.addChoice("End conversation", () => this.close());
  }

  openObject(object, onInspect) {
    this.mode = "object";
    this.panel.classList.remove("is-correct", "is-incorrect");
    this.clearChallengeEvidence();
    this.currentObject = object;
    this.kind.textContent = object.name.toUpperCase();
    this.speaker.textContent = object.name;
    this.text.textContent = object.description;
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

  renderChallenge(challenge, emergency) {
    this.mode = emergency ? "emergency" : "challenge";
    this.panel.classList.remove("is-correct", "is-incorrect");
    this.currentObject = null;
    this.activeChallenge = challenge;
    this.challengeFeedback = null;
    this.selectedApprovals.clear();
    this.sequenceOrder = challenge.startOrder ? [...challenge.startOrder] : [];
    this.kind.textContent = challenge.learning.toUpperCase();
    this.speaker.textContent = emergency ? "Emergency Response" : "Security Operations";
    this.text.textContent = challenge.scenario;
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
    this.text.textContent = result.explanation;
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
    button.textContent = label;
    button.addEventListener("click", handler);
    this.choices.appendChild(button);
  }

  close() {
    this.mode = null;
    this.panel.classList.remove("is-correct", "is-incorrect");
    this.currentNpc = null;
    this.currentObject = null;
    this.activeChallenge = null;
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
