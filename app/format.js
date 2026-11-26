// Money and date formatting helpers for HearthLedger.

export function money(amount) {
  const n = Number(amount) || 0;
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function moneyRound(amount) {
  const n = Number(amount) || 0;
  return "$" + Math.round(n).toLocaleString("en-US");
}

export function pct(part, whole) {
  if (!whole) return 0;
  return Math.round((part / whole) * 100);
}

export function shortDate(iso) {
  // "2026-11-14" -> "14 Nov"
  const parts = String(iso).split("-");
  if (parts.length !== 3) return String(iso);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const m = Number(parts[1]);
  return Number(parts[2]) + " " + (months[m - 1] || "");
}

export function monthLabel(monthId) {
  const parts = String(monthId).split("-");
  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  return (months[Number(parts[1]) - 1] || "") + " " + parts[0];
}

export function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
