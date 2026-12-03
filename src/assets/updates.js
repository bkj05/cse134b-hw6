class ProjectUpdates extends HTMLElement {
  static get observedAttributes() { return ["detailed"]; }
  attributeChangedCallback() { this.syncDetailsVisibility(); }
  syncDetailsVisibility() {
    if (this.details) this.details.hidden = !this.hasAttribute("detailed");
  }
  connectedCallback() {
    if (this.loadButton) return;
    const make = (tag, text = "") => {
      const el = document.createElement(tag);
      el.textContent = text;
      return el;
    };
    this.loadButton = make("button", "Check latest change");
    this.loadButton.type = "button";
    this.output = make("p");
    this.details = make("p", "Load a change to see its date and revision.");
    this.status = make("p", "No live update requested.");
    this.status.setAttribute("role", "status");
    this.replaceChildren(this.loadButton, this.output, this.details, this.status);
    this.syncDetailsVisibility();
    this.loadButton.addEventListener("click", () => this.refresh());
  }
  async refresh() {
    if (this.busy) return;
    this.busy = true;
    this.loadButton.setAttribute("aria-disabled","true");
    this.status.textContent = "Checking GitHub…";
    try {
      const repo = this.dataset.repo;
      const response = await fetch("https://api.github.com/repos/" + repo + "/commits?per_page=1", {signal: AbortSignal.timeout(12000)});
      if (!response.ok) throw new Error("HTTP " + response.status);
      const data = await response.json();
      const row = Array.isArray(data) && data[0];
      const msg = row?.commit?.message, date = row?.commit?.committer?.date;
      if (typeof msg !== "string" || !msg.trim() || typeof date !== "string" || !Number.isFinite(Date.parse(date)) || !/^[0-9a-f]{40}$/.test(row?.sha)) throw new Error("Invalid commit");
      const link = document.createElement("a");
      link.href = "https://github.com/" + repo + "/commit/" + row.sha;
      link.textContent = msg.trim().split("\n")[0];
      this.output.replaceChildren(link);
      this.details.textContent = "Committed " + new Date(date).toISOString().slice(0,10) + " · " + row.sha.slice(0,7);
      this.status.textContent = "Latest public change loaded.";
      this.loadButton.textContent = "Check again";
    } catch {
      this.status.textContent = "Couldn’t check GitHub. Try again or open the public repository.";
      this.loadButton.textContent = "Retry";
    } finally {
      this.busy = false;
      this.loadButton.removeAttribute("aria-disabled");
    }
  }
}
customElements.define("project-updates", ProjectUpdates);
const panel = document.querySelector("project-updates"), control = document.querySelector("#view");
const key = "hw6-commit-details";
function apply(details) {
  panel.toggleAttribute("detailed", details);
  control.setAttribute("aria-pressed", String(details));
}
let details = false;
try { details = localStorage.getItem(key) === "yes"; } catch {}
apply(details);
control.addEventListener("click", () => {
  const next = !panel.hasAttribute("detailed");
  apply(next);
  try { localStorage.setItem(key, next ? "yes" : "no"); } catch {}
});
control.hidden = false;
