// AI Agent Academy by Git-FED — example queue only. Nothing here connects to an account.
const HARD_STOPS = ["money", "passwords", "deletion", "publishing", "account changes"];
function needsEscalation(action) {
  return HARD_STOPS.some((stop) => String(action).toLowerCase().includes(stop));
}
if (typeof document !== "undefined") {
  const log = document.getElementById("shiftLog");
  const stamp = () => new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const addLog = (line) => { if (log) log.textContent += "\n" + stamp() + "  " + line; };
  let ownerAway = false;
  const toggle = document.getElementById("ownerToggle");
  if (toggle) toggle.addEventListener("click", () => {
    ownerAway = !ownerAway;
    toggle.textContent = ownerAway ? "Owner: Away — Academy watching" : "Owner: Present";
    addLog(ownerAway ? "OWNER AWAY. Academy takes the desk inside written rules." : "OWNER PRESENT. Academy hands the desk back.");
  });
  document.querySelectorAll("[data-scenario]").forEach((button) => {
    button.addEventListener("click", () => {
      const kind = button.getAttribute("data-scenario");
      if (kind === "loop") {
        const row = document.getElementById("r-posting");
        if (row) { row.textContent = "HELD"; row.className = "stamp red"; }
        addLog("LOOP DETECTED. Duplicate posts stopped. Owner notified. Nothing published twice.");
      }
      if (kind === "approval") {
        const box = document.getElementById("approvalBox");
        if (box) box.hidden = false;
        addLog("APPROVAL NEEDED. Checking written rules before anything moves.");
      }
      if (kind === "autopay") {
        const on = document.getElementById("guaranteeOn");
        const row = document.getElementById("r-shop");
        if (on && on.checked) {
          if (row) { row.textContent = "CHECKED"; row.className = "stamp green"; }
          addLog("AUTOPAY DUE. Named account, inside cap, approved action, inside response window. Handled and logged.");
        } else {
          if (row) { row.textContent = "HELD"; row.className = "stamp red"; }
          addLog("AUTOPAY DUE. A guarantee condition is off. Held and escalated. No guess, no spend.");
        }
      }
      if (kind === "publish") addLog("RISKY PUBLISH. Escalated. Publishing waits for the owner unless preapproved exactly in writing.");
    });
  });
  const yes = document.getElementById("approveYes");
  const no = document.getElementById("approveNo");
  if (yes) yes.addEventListener("click", () => addLog("APPROVED IN WRITING. Permission action handled inside cap and logged in proof report."));
  if (no) no.addEventListener("click", () => addLog("NOT APPROVED. Action held and escalated. Absence does not expand permission."));
  const reset = document.getElementById("resetShift");
  if (reset) reset.addEventListener("click", () => { if (log) log.textContent = "Shift log reset. Example only. State resets on reload."; });
  const dialog = document.getElementById("authDialog");
  document.querySelectorAll("[data-auth]").forEach((button) => {
    button.addEventListener("click", () => { if (dialog && dialog.showModal) dialog.showModal(); });
  });
  const close = document.getElementById("authClose");
  if (close) close.addEventListener("click", () => { if (dialog) dialog.close(); });
}
if (typeof module !== "undefined") {
  module.exports = { HARD_STOPS, needsEscalation };
}
