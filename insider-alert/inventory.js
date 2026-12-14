const INVENTORY_ITEMS = {
  "workstation-access-log": {
    name: "Workstation Access Log",
    description: "Fictional time-stamped workstation activity. Preserve the audit record and verify access against approved duties; it does not establish intent by itself."
  },
  "security-incident-report": {
    name: "Security Incident Report",
    description: "Initial report of confidential documents copied to removable media. Record the time, systems involved, and reporting source without drawing conclusions."
  },
  "company-security-policy": {
    name: "Company Security Policy",
    description: "Company information must be handled through approved systems and authorized access. Personal storage devices are not an approved transfer method."
  },
  "usb-incident-evidence": {
    name: "USB Incident Evidence",
    description: "A logged removable-media event associated with a file copy. Preserve the original records and handle evidence through authorized procedures."
  },
  "employee-access-report": {
    name: "Employee Access Report",
    description: "A time-bounded access summary for the investigation. Compare the activity with the employee's authorized work; access logs are evidence to assess, not proof of intent by themselves."
  },
  "access-control-matrix": {
    name: "Access Control Review",
    description: "Fictional employee responsibilities and access requests. Approve only permissions needed for authorized work, with appropriate scope and duration."
  },
  "emergency-alert-record": {
    name: "Emergency Alert Record",
    description: "Fictional monitoring notice for unusual folder access. The alert is unverified; preserve it and route it to authorized responders."
  },
  "investigation-notes": {
    name: "Investigation Notes",
    description: "Document verified observations, time stamps, and actions taken. Keep notes factual, confidential, and available only to authorized responders."
  },
  "server-access-summary": {
    name: "Server Archive Access Summary",
    description: "A fictional second alert came from a service identity with an outdated owner label. Preserve the audit record and verify the identity through the approved change ticket."
  },
  "case-timeline-discovery": {
    name: "Case Timeline Discovery",
    description: "The endpoint migration left a stale owner label on the archive service. Daniel's personal-device transfer was unauthorized, but the service query cannot be attributed to him. HR's remote-work request was pending."
  },
  "final-investigation-report": {
    name: "Final Investigation Findings",
    description: "Verified: Daniel transferred project drafts to a personal device without authorization. Not established: malicious intent or use of the archive-service identity. Follow-up: remediate the delayed request workflow, service-account ownership, and removable-media controls."
  },
  "training-handbook": {
    name: "Insider Threat Training Handbook",
    description: "SecureTech Academy field guide covering Insider Threat categories, Least Privilege, CIA Triad responsibilities, and approved incident reporting."
  }
};

for (const item of SHOP_CATALOG) {
  INVENTORY_ITEMS[item.id] = {
    name: item.name,
    description: item.description
  };
}

class Inventory {
  constructor(savedIds = [], onChange = () => {}) {
    this.onChange = onChange;
    this.collected = new Set(
      Array.isArray(savedIds) ? savedIds.filter(id => Object.prototype.hasOwnProperty.call(INVENTORY_ITEMS, id)) : []
    );
    this.selectedId = null;
    this.listElement = document.getElementById("inventory-list");
    this.contentElement = document.getElementById("inventory-content");
    this.listElement.addEventListener("click", event => {
      const button = event.target.closest("[data-item-id]");
      if (button) this.inspect(button.dataset.itemId);
    });
    this.render();
  }

  collect(itemId) {
    if (!Object.prototype.hasOwnProperty.call(INVENTORY_ITEMS, itemId) ||
        this.collected.has(itemId)) return false;
    this.collected.add(itemId);
    this.onChange({ type: "item-collected", itemId, item: INVENTORY_ITEMS[itemId] });
    this.render();
    return true;
  }

  inspect(itemId) {
    const item = INVENTORY_ITEMS[itemId];
    if (!item || !this.collected.has(itemId)) return;
    this.selectedId = itemId;
    this.contentElement.textContent = item.description;
    this.render();
  }

  render() {
    this.listElement.replaceChildren();
    if (this.collected.size === 0) {
      this.contentElement.textContent = "No items collected yet. Investigate marked equipment and records around the office.";
      return;
    }

    for (const id of this.collected) {
      const item = INVENTORY_ITEMS[id];
      const button = document.createElement("button");
      button.type = "button";
      button.className = "inventory-item" + (this.selectedId === id ? " selected" : "");
      button.dataset.itemId = id;
      button.textContent = item.name;
      this.listElement.appendChild(button);
    }

    if (!this.selectedId || !this.collected.has(this.selectedId)) {
      this.contentElement.textContent = "Select an item to inspect its details.";
    }
  }

  get ids() {
    return [...this.collected];
  }
}
