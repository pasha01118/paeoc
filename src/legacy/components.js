import { refreshIcons } from "./icons";

export function escapeHtml(value) {
  return String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ],
  );
}

export const statusColor = {
  good: "ok",
  healthy: "ok",
  ready: "ok",
  success: "ok",
  active: "ok",
  connected: "ok",
  passing: "ok",
  approved: "ok",
  clean: "ok",
  resolved: "ok",
  completed: "ok",
  warning: "warn",
  degraded: "warn",
  running: "violet",
  building: "violet",
  queued: "violet",
  pending: "warn",
  review: "warn",
  draft: "mtext",
  idle: "mtext",
  paused: "warn",
  triaged: "warn",
  changes: "warn",
  critical: "crit",
  failed: "crit",
  error: "crit",
  failing: "crit",
  conflict: "crit",
  open: "warn",
  cancelled: "mtext",
};
export const sevColor = {
  Critical: "crit",
  High: "crit",
  Medium: "warn",
  Low: "stext",
};
export const HEX = {
  ok: "#22C55E",
  warn: "#F59E0B",
  crit: "#EF4444",
  violet: "#A78BFA",
  accent: "#FF6A00",
  mtext: "#71717A",
  stext: "#A1A1AA",
};
export function badge(text, color) {
  const c = statusColor[text] || statusColor[color] || color;
  const h = HEX[c] || "#A1A1AA";
  return `<span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-medium border capitalize touch-target" style="background:${h}14;color:${h};border-color:${h}30"><span class="w-1.5 h-1.5 rounded-full" style="background:${h}"></span>${text}</span>`;
}
export function pill(text, color) {
  const h = HEX[color] || "#A1A1AA";
  return `<span class="inline-flex px-2 py-0.5 rounded-md text-[11px] font-medium capitalize touch-target" style="background:${h}14;color:${h}">${text}</span>`;
}
export function pageHeader(title, desc, actions = "") {
  return `<div class="flex flex-wrap items-start justify-between gap-4 mb-6"><div class="min-w-0"><h1 class="text-[26px] leading-tight font-extrabold tracking-tight">${escapeHtml(title)}</h1><p class="text-stext text-sm mt-1 truncate">${desc}</p></div><div class="flex flex-wrap items-center gap-2">${actions}</div></div>`;
}
export function btn(label, icon, primary = false, onclick = "") {
  return `<button onclick="${onclick}" class="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold transition touch-target ${primary ? "bg-accent hover:bg-orange-600 text-white shadow-lg shadow-accent/20" : "bg-surface2 hover:bg-bdr text-stext border border-bdr"}">${icon ? `<i data-lucide="${icon}" class="w-4 h-4"></i>` : ""}${label}</button>`;
}
export function card(inner, extra = "") {
  return `<div class="bg-surface border border-bdr rounded-2xl ${extra}">${inner}</div>`;
}
export function demoNote() {
  return `<div class="flex items-center gap-2 text-[11px] text-mtext mb-4 touch-target"><i data-lucide="info" class="w-3.5 h-3.5 shrink-0"></i><span><span class="text-stext font-medium">Simulated data</span> — demonstration data only. No backend, deployments, or external services are connected.</span></div>`;
}
export function kpi(label, value, icon, color, sub, spark) {
  const h = HEX[color] || "#FF6A00";
  return `<div class="kpi-card bg-surface border border-bdr rounded-2xl p-4 hover:border-bdr transition group touch-card"><div class="flex items-start justify-between"><div class="w-9 h-9 rounded-lg flex items-center justify-center touch-target" style="background:${h}16;color:${h}"><i data-lucide="${icon}" class="w-[18px] h-[18px]"></i></div>${spark ? `<span class="text-[11px] ${spark.startsWith("+") ? "text-ok" : "text-crit"} font-semibold">${spark}</span>` : ""}</div><div class="mt-3 text-2xl font-extrabold tracking-tight">${value}</div><div class="text-xs text-stext mt-0.5">${label}</div>${sub ? `<div class="text-[11px] text-mtext mt-1">${sub}</div>` : ""}</div>`;
}
export function toast(title, msg, type = "ok") {
  const h = HEX[type] || HEX.ok;
  const icon =
    type === "crit"
      ? "alert-triangle"
      : type === "warn"
        ? "clock"
        : "check-circle";
  const id = "t" + Date.now() + Math.random().toString(16).slice(2);
  const el = document.createElement("div");
  el.id = id;
  el.className =
    "toast-in bg-surface border border-bdr rounded-xl shadow-2xl p-3.5 flex gap-3 touch-card";
  el.innerHTML = `<div class="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 touch-target" style="background:${h}16;color:${h}"><i data-lucide="${icon}" class="w-4 h-4"></i></div><div class="flex-1 min-w-0"><div class="text-sm font-semibold leading-tight">${escapeHtml(title)}</div><div class="text-xs text-stext mt-0.5 leading-snug">${escapeHtml(msg)}</div></div><button aria-label="Dismiss notification" onclick="document.getElementById('${id}').remove()" class="text-mtext hover:text-ptext shrink-0 touch-target"><i data-lucide="x" class="w-4 h-4"></i></button>`;
  document.getElementById("toasts").appendChild(el);
  refreshIcons();
  setTimeout(() => {
    el.style.opacity = "0";
    el.style.transition = "opacity .3s";
    setTimeout(() => el.remove(), 320);
  }, 3800);
}
