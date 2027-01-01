// Ai-Agent-Sitters proof report helper
const HARD_STOPS = ["money", "passwords", "deletion", "publishing", "account changes"];
function sitterStatus(agent, checkedAt) {
  return { agent, checkedAt, status: "checked", proofRequired: true, hardStops: HARD_STOPS };
}
function needsEscalation(action) {
  return HARD_STOPS.some((stop) => action.toLowerCase().includes(stop));
}
function dailyReport(checks) {
  return checks.map((check) => `${check.agent}: ${check.status} at ${check.checkedAt}`).join("\n");
}
if (typeof module !== "undefined") {
  module.exports = { HARD_STOPS, sitterStatus, needsEscalation, dailyReport };
}
