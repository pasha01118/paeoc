import { sections as NAV, primarySections } from "../app/sections";
import {
  KPI,
  AGENTS,
  MISSIONS,
  REPOS,
  PRS,
  WORKFLOWS,
  DEPLOYS,
  AUTOMATIONS,
  FINDINGS,
  INFRA,
  INTEGRATIONS,
  EMAILS,
  DOCS,
  APPROVALS,
  PROJECT_COLS,
} from "./simulation";
import {
  badge,
  pill,
  btn,
  card,
  toast,
  statusColor,
  sevColor,
  HEX,
  escapeHtml,
} from "./components";
import {
  destroyCharts,
  renderCharts,
  renderAiChart,
  renderSecChart,
  renderAnalyticsCharts,
} from "./charts";
import { PAGES, prRows, prCards, repoCards, repoList } from "./views";
import { refreshIcons } from "./icons";

let renderConnectedSection = null;

let current = "command",
  missionFilter = "All";
function updateSync() {
  const el = document.getElementById("syncTime");
  if (el) {
    const d = new Date();
    el.textContent = d.toISOString().slice(11, 19) + " UTC";
  }
}

function runRepoScan() {
  toast(
    "Repository scan started",
    "Repository Auditor is scanning 48 repos (simulated).",
    "violet",
  );
  navigate("ai");
  setTimeout(
    () =>
      toast(
        "Scan complete",
        "14 issues found — 9 auto-fixable (simulated).",
        "ok",
      ),
    1800,
  );
}
function queueMission() {
  const t = document.getElementById("missionTitle");
  const title = (t && t.value.trim()) || "Untitled operational mission";
  const agent =
    document.getElementById("missionAgent")?.value || "Chief Orchestrator";
  const pri = document.getElementById("missionPriority")?.value || "High";
  const repo = document.getElementById("missionRepo")?.value || "web-platform";
  MISSIONS.unshift([
    title,
    agent,
    repo,
    pri,
    "queued",
    "—",
    "—",
    "Awaiting orchestrator approval",
  ]);
  missionFilter = "All";
  toast("Mission queued", `"${title}" assigned to ${agent} (simulated).`, "ok");
  navigate("ai");
  updateBottomNavBadges();
}
function setMissionFilter(f) {
  missionFilter = f;
  navigate("ai");
  document
    .querySelector("#missionTableCard button[aria-pressed=true]")
    ?.focus({ preventScroll: true });
}
let repositoryList = false;
function filterRepos() {
  const query = get("repoSearch").value.trim().toLowerCase();
  const language = get("repoLanguage").value;
  const health = get("repoHealth").value;
  const indices = REPOS.flatMap((repo, index) => {
    const matches =
      repo.join(" ").toLowerCase().includes(query) &&
      (!language || repo[2] === language) &&
      (!health || repo[7] === health);
    return matches ? [index] : [];
  });
  get("repoGrid").innerHTML = repositoryList
    ? repoList(indices)
    : repoCards(indices);
  get("repoCount").textContent = indices.length + " repositories";
  refreshControls();
}
function toggleRepoView(button) {
  repositoryList = !repositoryList;
  button.setAttribute("aria-pressed", String(repositoryList));
  button.lastChild.textContent = repositoryList ? "Card View" : "Table View";
  filterRepos();
}
function filterPRs(k) {
  const map = {
    open: (p) => ["open", "passing"].includes(p[7]) || p[9] === "approved",
    draft: (p) => p[6] === "draft",
    pending: (p) => p[9] === "pending" || p[9] === "review",
    changes: (p) => p[9] === "changes" || p[7] === "failing",
    approved: (p) => p[9] === "approved",
    conflict: (p) => p[8] === "conflict",
  };
  const fn = map[k] || (() => true);
  const idxs = PRS.map((p, i) => i).filter((i) => fn(PRS[i]));
  document.getElementById("prList").innerHTML = prRows(idxs);
  document.getElementById("prListCards").innerHTML = prCards(idxs);
  document.getElementById("prFilterLabel").textContent =
    k === "all" ? "Showing all" : idxs.length + " matching";
  refreshControls();
}
function runWorkflow() {
  const n = Number(WORKFLOWS[0][1].slice(1)) + 1;
  WORKFLOWS.unshift([
    "CI — Build & Test",
    "#" + n,
    "main",
    "e7b3a19",
    "manual",
    "0s",
    "running",
    "—",
    "—",
  ]);
  toast(
    "Workflow started",
    "CI — Build & Test #" + n + " is running (simulated).",
    "violet",
  );
  if (current === "cicd") navigate("cicd");
  const run = WORKFLOWS[0];
  setTimeout(() => {
    run[6] = "success";
    run[5] = "3m 48s";
    if (current === "cicd") navigate("cicd");
  }, 4000);
}
function newDeploy() {
  DEPLOYS.unshift([
    "web-platform",
    "Preview",
    "feat/gql-v2",
    "e7b3a19",
    "0s",
    "preview-new.paeoc.dev",
    "building",
    "—",
  ]);
  toast("Deployment started", "Preview build queued (simulated).", "violet");
  const deployment = DEPLOYS[0];
  if (current === "deploy") navigate("deploy");
  setTimeout(() => {
    deployment[6] = "ready";
    deployment[7] = "healthy";
    deployment[4] = "2m 41s";
    if (current === "deploy") navigate("deploy");
    toast(
      "Deployment ready",
      "preview-new.paeoc.dev is live (simulated).",
      "ok",
    );
  }, 4000);
}
function saveAutomation() {
  const name =
    document.getElementById("autoName")?.value.trim() || "Untitled automation";
  const tr = document.getElementById("autoTrigger")?.value || "PR opened";
  const ac = document.getElementById("autoAction")?.value || "Run AI agent";
  AUTOMATIONS.unshift([name, tr, ac, "active", 0]);
  toast("Automation active", `"${name}" — ${tr} → ${ac} (simulated).`, "ok");
  navigate("auto");
}
function toggleAutomation(i) {
  AUTOMATIONS[i][3] = AUTOMATIONS[i][3] === "active" ? "paused" : "active";
  toast(
    "Automation " + (AUTOMATIONS[i][3] === "active" ? "activated" : "paused"),
    AUTOMATIONS[i][0] + " updated (simulated).",
    "ok",
  );
  navigate("auto");
}
let agentCycle = 0;
const extraAgents = [
  [
    "Release Agent",
    "Coordinates releases & changelogs",
    "Release",
    "idle",
    "—",
    "GPT-4o-mini",
    "1m ago",
    91.5,
  ],
  [
    "Performance Agent",
    "Profiles bottlenecks & optimises hot paths",
    "Performance",
    "active",
    "Profiling payments-api",
    "Claude 3.5",
    "just now",
    93.8,
  ],
  [
    "Compatibility Agent",
    "Checks API & schema compatibility",
    "Quality",
    "idle",
    "—",
    "GPT-4o",
    "30m ago",
    92.1,
  ],
];
function deployAgent() {
  const a = extraAgents[agentCycle % extraAgents.length];
  agentCycle++;
  if (AGENTS.find((x) => x[0] === a[0])) {
    toast("Agent exists", a[0] + " is already in the workforce.", "warn");
    navigate("agents");
    return;
  }
  AGENTS.unshift([...a]);
  toast("Agent deployed", a[0] + " added to workforce (simulated).", "ok");
  navigate("agents");
}
function runAudit() {
  toast(
    "Security audit started",
    "Security Auditor scanning dependencies (simulated)…",
    "violet",
  );
  setTimeout(() => {
    toast(
      "Audit complete",
      "3 critical, 2 high findings confirmed. Review below.",
      "crit",
    );
    if (current === "security") navigate("security");
  }, 1600);
}
function refreshInfra() {
  INFRA.forEach((s) => (s[4] = "just now"));
  toast(
    "Infrastructure refreshed",
    "All service checks updated (simulated).",
    "ok",
  );
  navigate("infra");
}
function toggleIntegration(i) {
  INTEGRATIONS[i][3] =
    INTEGRATIONS[i][3] === "connected" ? "paused" : "connected";
  toast(
    INTEGRATIONS[i][0],
    INTEGRATIONS[i][3] === "connected"
      ? "Integration connected (simulated)."
      : "Integration paused (simulated).",
    "ok",
  );
  navigate("api");
}
function addIntegration() {
  INTEGRATIONS.unshift([
    "Sentry",
    "alert-triangle",
    "Error tracking",
    "connected",
  ]);
  toast("Integration added", "Sentry connected (simulated).", "ok");
  if (current === "api") navigate("api");
}
function readEmail(i) {
  if (!EMAILS[i][5]) {
    EMAILS[i][5] = true;
    toast("Marked read", EMAILS[i][1], "ok");
    navigate("email");
  } else toast("Email", EMAILS[i][1] + " — " + EMAILS[i][2], "violet");
}
function composeEmail() {
  showDrawer(
    drawerHead("Compose Email", "Simulated — nothing will be sent") +
      `<div class="p-5 space-y-4"><div><label for="mailRecipient" class="text-xs text-stext mb-1.5 block">To</label><input id="mailRecipient" class="w-full bg-surface2 border border-bdr rounded-lg px-3 py-2.5 text-sm outline-none touch-target" placeholder="teammate@paeoc.dev"></div><div><label for="mailSubject" class="text-xs text-stext mb-1.5 block">Subject</label><input id="mailSubject" class="w-full bg-surface2 border border-bdr rounded-lg px-3 py-2.5 text-sm outline-none touch-target" placeholder="Subject"></div><div><label for="mailMessage" class="text-xs text-stext mb-1.5 block">Message</label><textarea id="mailMessage" rows="6" class="w-full bg-surface2 border border-bdr rounded-lg px-3 py-2.5 text-sm outline-none resize-none touch-target" placeholder="Write a message…"></textarea></div><div class="flex flex-wrap gap-2">${btn("Send (Simulated)", "send", true, "closeDrawer();toast('Message sent','Your email was queued (simulated — not delivered).','ok')")}${btn("Cancel", "x", false, "closeDrawer()")}</div></div>`,
  );
}
function moveProject(ci, ii) {
  const item = PROJECT_COLS[ci].items.splice(ii, 1)[0];
  const next = (ci + 1) % PROJECT_COLS.length;
  PROJECT_COLS[next].items.push(item);
  toast("Moved", `"${item[0]}" → ${PROJECT_COLS[next].t} (simulated).`, "ok");
  navigate("projects");
}
function addProjectCard() {
  PROJECT_COLS[0].items.push(["New initiative — define scope", 12]);
  toast("Card created", "Added to Backlog (simulated).", "ok");
  navigate("projects");
}
function generateDocs() {
  DOCS.unshift([
    "API Changelog — Auto",
    "Generated from merged PRs",
    "sparkles",
    "Just now",
  ]);
  toast(
    "Documentation generated",
    "API Changelog created by Documentation Agent (simulated).",
    "ok",
  );
  if (current === "docs") navigate("docs");
}
function buildReport() {
  AGENTS.find((agent) => agent[0] === "Reporting Agent")[4] =
    "Building custom report";
  toast(
    "Report building",
    "Reporting Agent is compiling your report (simulated).",
    "violet",
  );
  setTimeout(
    () =>
      toast(
        "Report ready",
        "Weekly operations report is ready in Analytics (simulated).",
        "ok",
      ),
    1800,
  );
}
function decideApproval(i, ok) {
  const a = APPROVALS[i];
  APPROVALS.splice(i, 1);
  toast(
    ok ? "Approved" : "Rejected",
    a[0] + " (simulated).",
    ok ? "ok" : "crit",
  );
  navigate("notif");
  updateBottomNavBadges();
}
function approveAll() {
  if (!APPROVALS.length) {
    toast("Nothing pending", "All approvals are clear.", "ok");
    return;
  }
  APPROVALS.splice(0);
  toast(
    "All approved",
    "Every pending approval was approved (simulated).",
    "ok",
  );
  navigate("notif");
  updateBottomNavBadges();
}
function switchSettings(el, t) {
  document.querySelectorAll(".settings-tab").forEach((b) => {
    b.className =
      "settings-tab w-full text-left px-3 py-2.5 rounded-lg text-sm text-stext hover:bg-surface2 touch-target";
  });
  el.className =
    "settings-tab w-full text-left px-3 py-2.5 rounded-lg text-sm bg-accent/15 text-accent font-semibold touch-target";
  const h = document.getElementById("settingsTitle");
  if (h) h.textContent = t + " Settings";
}
function toggleSwitch(button) {
  const enabled = button.getAttribute("aria-checked") !== "true";
  const value = String(enabled);
  button.dataset.on = value;
  button.setAttribute("aria-checked", value);
  preferences.set(button.getAttribute("aria-label"), value);
  toast(
    "Preference updated",
    enabled ? "Enabled (simulated)." : "Disabled (simulated).",
    "ok",
  );
}
const profileFields = ["setName", "setRole", "setEmail"];
const profile = {};
const preferences = new Map();

function restoreSettings() {
  for (const id of profileFields) {
    if (id in profile) get(id).value = profile[id];
  }
  document.querySelectorAll('#content [role="switch"]').forEach((button) => {
    const preference = preferences.get(button.getAttribute("aria-label"));
    if (preference !== undefined) {
      button.dataset.on = preference;
      button.setAttribute("aria-checked", preference);
    }
  });
}

function saveSettings() {
  for (const id of profileFields) profile[id] = get(id).value.trim();
  toast(
    "Settings saved",
    `Profile for ${profile.setName || "Alex Mercer"} saved for this session (simulated).`,
    "ok",
  );
}
let unread = 7;
function clearBell() {
  unread = 0;
  updateNav();
  closeBell();
  get("bellBtn").focus();
  const b = document.getElementById("bellBadge");
  if (b) b.style.display = "none";
  toast(
    "Notifications cleared",
    "All notifications marked read (simulated).",
    "ok",
  );
}
function toggleBell() {
  const d = document.getElementById("bellDrop");
  d.classList.toggle("hidden");
  document
    .getElementById("bellBtn")
    .setAttribute("aria-expanded", !d.classList.contains("hidden"));
}
function closeBell() {
  document.getElementById("bellDrop").classList.add("hidden");
  document.getElementById("bellBtn").setAttribute("aria-expanded", "false");
}
function openQuick() {
  openDialog("quickModal");
}
function closeQuick() {
  closeDialog("quickModal");
}

// ---------- DRAWERS ----------
function showDrawer(html) {
  const drawer = document.getElementById("drawer");
  drawer.innerHTML = html;
  drawer.scrollTop = 0;
  refreshControls();
  openDialog("drawer");
}
function closeDrawer() {
  closeDialog("drawer");
}
function drawerHead(title, sub) {
  return `<div class="sticky top-0 glass border-b border-bdr px-5 py-4 flex items-start justify-between z-10 gap-3"><div class="min-w-0"><h3 id="drawerTitle" class="font-semibold leading-tight">${escapeHtml(title)}</h3><p class="text-xs text-mtext mt-0.5">${escapeHtml(sub)} · Simulated</p></div><button onclick="closeDrawer()" class="p-2 rounded-lg hover:bg-surface2 shrink-0 touch-target" aria-label="Close drawer"><i data-lucide="x" class="w-5 h-5 text-stext"></i></button></div>`;
}
function stepsHTML(steps) {
  return steps
    .map(
      ([s, st]) =>
        `<div class="flex items-center gap-2 text-sm"><i data-lucide="${st === "done" ? "check-circle" : st === "failed" ? "x-circle" : st === "active" ? "loader" : "circle"}" class="w-4 h-4 shrink-0 ${st === "done" ? "text-ok" : st === "failed" ? "text-crit" : st === "active" ? "text-violet spin" : ""}"></i><span class="${st === "pending" || st === "skip" ? "text-mtext" : ""} ${st === "skip" ? "line-through" : ""}">${s}</span></div>`,
    )
    .join("");
}

function openMission(i) {
  const m = MISSIONS[i];
  showDrawer(
    drawerHead(m[0], `${m[1]} · ${m[2]}`) +
      `<div class="p-5 space-y-5">
<div class="flex gap-2 flex-wrap items-center">${badge(m[4], statusColor[m[4]])}${pill(m[3], sevColor[m[3]] || "stext")}<span class="text-xs text-mtext ml-auto">Duration ${m[6]}</span></div>
<div><h4 class="text-sm font-semibold mb-2">Result Summary</h4><p class="text-sm text-stext bg-surface2 border border-bdr rounded-xl p-3">${m[7]}</p></div>
<div><h4 class="text-sm font-semibold mb-2.5">Execution Steps</h4><div class="space-y-2">${stepsHTML(
        [
          ["Initialize mission context", "done"],
          ["Clone & analyze repository", "done"],
          [
            "Run analysis engine",
            m[4] === "running"
              ? "active"
              : m[4] === "failed"
                ? "failed"
                : "done",
          ],
          ["Compile findings", m[4] === "completed" ? "done" : "pending"],
          [
            "Generate proposed actions",
            m[4] === "completed" ? "done" : "pending",
          ],
        ],
      )}</div></div>
<div><h4 class="text-sm font-semibold mb-2">Execution Logs</h4><div class="bg-bg border border-bdr rounded-xl p-3 font-mono text-[11px] text-stext space-y-1.5 max-h-48 overflow-y-auto"><div><span class="text-mtext">09:42:01</span> <span class="text-violet">[INFO]</span> Mission started</div><div><span class="text-mtext">09:42:03</span> <span class="text-violet">[INFO]</span> Agent ${m[1]} assigned</div><div><span class="text-mtext">09:42:08</span> <span class="text-ok">[OK]</span> Repository ${m[2]} cloned</div><div><span class="text-mtext">09:43:21</span> <span class="text-warn">[WARN]</span> 3 potential issues detected</div><div><span class="text-mtext">09:44:55</span> <span class="text-violet">[INFO]</span> Generating remediation proposals</div></div></div>
<div><h4 class="text-sm font-semibold mb-2">Proposed Actions <span class="text-[10px] text-mtext font-normal">(simulated)</span></h4><div class="p-3 rounded-xl bg-accent/5 border border-accent/20 text-sm flex items-start gap-2"><i data-lucide="lightbulb" class="w-4 h-4 text-accent mt-0.5 shrink-0"></i><div>Apply fixes and add validation. Requires human approval before execution.</div></div></div>
<div class="flex flex-wrap gap-2">${btn("Approve", "check", true, `decideMission(${i},true)`)}${btn("Reject", "x", false, `decideMission(${i},false)`)}${btn("Re-run", "rotate-ccw", false, `decideMission(${i},'rerun')`)}</div></div>`,
  );
}
function decideMission(i, act) {
  if (act === true) {
    MISSIONS[i][4] = "completed";
    MISSIONS[i][7] = "Approved by human — changes proposed for review.";
    toast("Mission approved", "Proposed actions approved (simulated).", "ok");
  } else if (act === "rerun") {
    MISSIONS[i][4] = "running";
    toast("Mission re-running", "Agent restarted (simulated).", "violet");
  } else {
    MISSIONS[i][4] = "failed";
    toast("Mission rejected", "Mission rejected (simulated).", "crit");
  }
  closeDrawer();
  if (current === "ai") navigate("ai");
  updateBottomNavBadges();
}

function openRepo(i) {
  const r = REPOS[i];
  showDrawer(
    drawerHead(r[0], `${r[1]} · ${r[2]} · ${r[3]}`) +
      `<div class="p-5 space-y-5">
<div class="flex gap-2 items-center">${badge(r[7], statusColor[r[7]])}<span class="text-xs text-mtext ml-auto">Last activity ${r[6]}</span></div>
<div class="flex gap-1.5 text-xs border-b border-bdr pb-3 flex-wrap">${["Overview", "Branches", "Commits", "Issues", "PRs", "Security"].map((t, k) => `<button onclick="toast('Tab','${t} view (simulated).','ok')" class="px-2.5 py-1.5 rounded-md ${k === 0 ? "bg-accent/15 text-accent font-semibold" : "text-mtext hover:bg-surface2"} touch-target">${t}</button>`).join("")}</div>
<div class="grid grid-cols-2 gap-3"><div class="p-3 rounded-xl bg-surface2 border border-bdr"><div class="text-xl font-extrabold">${r[4]}</div><div class="text-[11px] text-stext">Open Issues</div></div><div class="p-3 rounded-xl bg-surface2 border border-bdr"><div class="text-xl font-extrabold">${r[5]}</div><div class="text-[11px] text-stext">Open PRs</div></div><div class="p-3 rounded-xl bg-surface2 border border-bdr"><div class="text-xl font-extrabold text-ok">94%</div><div class="text-[11px] text-stext">Health Score</div></div><div class="p-3 rounded-xl bg-surface2 border border-bdr"><div class="text-xl font-extrabold">1.2k</div><div class="text-[11px] text-stext">Commits</div></div></div>
<div><h4 class="text-sm font-semibold mb-2">Recent Commits</h4><div class="space-y-2">${["feat: add idempotency keys", "fix: handle null session", "chore: bump dependencies", "refactor: extract helpers"].map((c, k) => `<div class="flex items-center gap-2 text-sm"><i data-lucide="git-commit" class="w-4 h-4 text-accent shrink-0"></i><span class="flex-1 truncate">${c}</span><span class="font-mono text-[11px] text-mtext">a${k}f9c2</span></div>`).join("")}</div></div>
<div><h4 class="text-sm font-semibold mb-2">Dependencies</h4><div class="text-sm text-stext bg-surface2 border border-bdr rounded-xl p-3">142 dependencies · <span class="text-warn font-medium">3 outdated</span> · <span class="text-crit font-medium">1 vulnerable</span></div></div>
${btn("Scan Repository", "radar", true, "closeDrawer();runRepoScan()")}
</div>`,
  );
}

function reviewPR(index, approved) {
  const pr = PRS[index];
  pr[9] = approved ? "approved" : "changes";
  closeDrawer();
  toast(
    approved ? "Review approved" : "Changes requested",
    approved
      ? `PR #${pr[0]} review approved (simulated).`
      : `Feedback sent to @${pr[3]} (simulated).`,
    approved ? "ok" : "warn",
  );
  if (current === "prs") navigate("prs");
}

function openPR(i) {
  const p = PRS[i];
  showDrawer(
    drawerHead(`#${p[0]} ${p[1]}`, `${p[2]} · @${p[3]}`) +
      `<div class="p-5 space-y-5">
<div class="flex items-center gap-2 flex-wrap">${badge(p[7], statusColor[p[7]])}${badge(p[8], statusColor[p[8]])}${pill(p[9], statusColor[p[9]] || "stext")}<span class="font-mono text-xs text-mtext">${p[4]} → ${p[5]}</span></div>
<div class="grid grid-cols-3 gap-3 text-center"><div class="p-3 rounded-xl bg-surface2 border border-bdr"><div class="text-lg font-extrabold">14</div><div class="text-[10px] text-mtext">Files</div></div><div class="p-3 rounded-xl bg-surface2 border border-bdr"><div class="text-lg font-extrabold text-ok">+412</div><div class="text-[10px] text-mtext">Added</div></div><div class="p-3 rounded-xl bg-surface2 border border-bdr"><div class="text-lg font-extrabold text-crit">-87</div><div class="text-[10px] text-mtext">Removed</div></div></div>
<div><h4 class="text-sm font-semibold mb-3 flex items-center gap-2"><i data-lucide="brain-circuit" class="w-4 h-4 text-violet"></i>AI Review Panel</h4><div class="space-y-2.5">${[
        ["Correctness", 92, "ok"],
        ["Security", 68, "warn"],
        ["Performance", 88, "ok"],
        ["Maintainability", 95, "ok"],
        ["Compatibility", 90, "ok"],
        ["Test Coverage", 74, "warn"],
      ]
        .map(
          ([l, v, c]) =>
            `<div class="flex items-center gap-3"><span class="text-xs w-28 text-stext">${l}</span><div class="flex-1 h-1.5 rounded-full bg-surface2 overflow-hidden"><div class="h-full" style="width:${v}%;background:${HEX[c]}"></div></div><span class="text-xs font-bold w-8 text-right" style="color:${HEX[c]}">${v}</span></div>`,
        )
        .join("")}</div></div>
<div><h4 class="text-sm font-semibold mb-2">Review Findings</h4><div class="space-y-2"><div class="p-3 rounded-xl bg-warn/5 border border-warn/20 text-xs flex items-start gap-2"><i data-lucide="alert-triangle" class="w-4 h-4 text-warn mt-0.5 shrink-0"></i><div><div class="font-semibold">Missing input validation on line 142</div><div class="text-mtext mt-0.5">Suggested fix: validate payload before processing (proposal only)</div></div></div><div class="p-3 rounded-xl bg-crit/5 border border-crit/20 text-xs flex items-start gap-2"><i data-lucide="shield-alert" class="w-4 h-4 text-crit mt-0.5 shrink-0"></i><div><div class="font-semibold">Potential race condition in handler</div><div class="text-mtext mt-0.5">Consider adding a lock around shared state (proposal only)</div></div></div></div></div>
<div class="flex flex-wrap gap-2">${btn("Approve Review", "check", true, `reviewPR(${i},true)`)}${btn("Request Changes", "message-square", false, `reviewPR(${i},false)`)}</div>
<div class="p-3 rounded-xl bg-surface2 border border-bdr text-[11px] text-mtext flex items-center gap-2"><i data-lucide="info" class="w-4 h-4 shrink-0"></i>Merge actions are disabled in demonstration mode.</div></div>`,
  );
}

function openWorkflow(i) {
  const w = WORKFLOWS[i];
  showDrawer(
    drawerHead(`${w[0]} ${w[1]}`, `${w[2]} · ${w[3]}`) +
      `<div class="p-5 space-y-5">
<div class="flex gap-2 items-center">${badge(w[6], statusColor[w[6]])}<span class="text-xs text-mtext ml-auto">Duration ${w[5]}</span></div>
${w[6] === "failed" ? `<div class="p-3 rounded-xl bg-crit/5 border border-crit/20"><div class="text-xs font-bold text-crit mb-1">Failed Step: ${w[7]}</div><div class="text-[11px] text-stext font-mono">${w[8]}</div></div>` : ""}
<div><h4 class="text-sm font-semibold mb-2.5">Execution Timeline</h4><div class="space-y-2">${stepsHTML(
        [
          ["Checkout", "done"],
          ["Install Dependencies", "done"],
          ["Lint", "done"],
          ["Build", "done"],
          ["Unit Tests", w[6] === "failed" ? "failed" : "done"],
          [
            "Deploy",
            w[6] === "running" ? "active" : w[6] === "failed" ? "skip" : "done",
          ],
        ],
      )}</div></div>
<div><h4 class="text-sm font-semibold mb-2">Log Output</h4><div class="bg-bg border border-bdr rounded-xl p-3 font-mono text-[11px] text-stext space-y-1 max-h-56 overflow-y-auto"><div class="text-ok">✓ Checkout complete</div><div class="text-ok">✓ Dependencies installed (142 packages)</div><div class="text-ok">✓ Lint passed</div><div class="text-ok">✓ Build succeeded</div>${w[6] === "failed" ? '<div class="text-crit">✗ Test failed: auth.spec.ts:142</div><div class="text-crit">  Expected: 200, Received: 401</div><div class="text-crit">Process exited with code 1</div>' : w[6] === "running" ? '<div class="text-violet">… Deploying to production</div>' : '<div class="text-ok">✓ All tests passed</div>'}</div></div>
${btn("Re-run Workflow", "rotate-ccw", true, "closeDrawer();runWorkflow()")}
</div>`,
  );
}

function openDeploy(i) {
  const d = DEPLOYS[i];
  showDrawer(
    drawerHead(d[0], `${d[1]} · ${d[5]}`) +
      `<div class="p-5 space-y-5">
<div class="flex gap-2 items-center flex-wrap">${badge(d[6], statusColor[d[6]])}${d[7] !== "—" ? badge(d[7], statusColor[d[7]]) : ""}<span class="text-xs text-mtext ml-auto">Build ${d[4]}</span></div>
<div class="grid grid-cols-2 gap-3 text-sm"><div class="p-3 rounded-xl bg-surface2 border border-bdr"><div class="text-[11px] text-mtext mb-0.5">Branch</div><div class="font-mono text-[13px]">${d[2]}</div></div><div class="p-3 rounded-xl bg-surface2 border border-bdr"><div class="text-[11px] text-mtext mb-0.5">Commit</div><div class="font-mono text-[13px]">${d[3]}</div></div><div class="p-3 rounded-xl bg-surface2 border border-bdr col-span-2"><div class="text-[11px] text-mtext mb-0.5">Domain</div><div class="font-mono text-accent text-[13px]">${d[5]}</div></div></div>
<div><h4 class="text-sm font-semibold mb-2.5">Deployment Events</h4><div class="space-y-2">${stepsHTML(
        [
          ["Build queued", "done"],
          ["Dependencies installed", "done"],
          ["Build completed", "done"],
          ["Uploading assets", "done"],
          [
            "Deployment " + d[6],
            d[6] === "ready" ? "done" : d[6] === "error" ? "failed" : "active",
          ],
        ],
      )}</div></div>
<div><h4 class="text-sm font-semibold mb-2">Build Output</h4><div class="bg-bg border border-bdr rounded-xl p-3 font-mono text-[11px] text-stext space-y-1 max-h-40 overflow-y-auto"><div>Building...</div><div class="text-ok">✓ Compiled successfully</div><div>Generating static pages (24/24)</div><div class="text-ok">✓ Build optimized</div>${d[6] === "error" ? '<div class="text-crit">✗ Health check failed</div>' : '<div class="text-ok">✓ Deployment live</div>'}</div></div>
<div><h4 class="text-sm font-semibold mb-2">Health Checks</h4><div class="grid grid-cols-3 gap-2 text-center">${[
        ["Uptime", "99.9%", "ok"],
        ["Latency", "42ms", "ok"],
        [
          "Errors",
          d[7] === "degraded" ? "2.1%" : "0.0%",
          d[7] === "degraded" ? "warn" : "ok",
        ],
      ]
        .map(
          ([l, v, c]) =>
            `<div class="p-2.5 rounded-xl bg-surface2 border border-bdr"><div class="text-sm font-extrabold" style="color:${HEX[c]}">${v}</div><div class="text-[10px] text-mtext">${l}</div></div>`,
        )
        .join("")}</div></div>
${d[1] === "Production" ? btn("Rollback (Simulated)", "rotate-ccw", false, "toast('Rollback queued','Rollback to previous release queued (simulated).','warn');closeDrawer()") : ""}
</div>`,
  );
}

function openAgent(i) {
  const a = AGENTS[i];
  showDrawer(
    drawerHead(a[0], a[2] + " Agent") +
      `<div class="p-5 space-y-5">
<div class="flex items-center gap-3"><div class="w-12 h-12 rounded-2xl bg-violet/10 flex items-center justify-center shrink-0"><i data-lucide="bot" class="w-6 h-6 text-violet"></i></div><div class="flex-1">${badge(a[3], statusColor[a[3]])}<div class="text-[11px] text-mtext mt-1.5">Model: ${a[5]} · Last active ${a[6]}</div></div></div>
<p class="text-sm text-stext leading-relaxed">${a[1]}</p>
<div><h4 class="text-sm font-semibold mb-2">Current Mission</h4><div class="p-3 rounded-xl bg-surface2 border border-bdr text-sm flex items-center gap-2"><i data-lucide="target" class="w-4 h-4 text-accent shrink-0"></i>${a[4]}</div></div>
<div><h4 class="text-sm font-semibold mb-2">Performance Metrics</h4><div class="grid grid-cols-2 gap-3"><div class="p-3 rounded-xl bg-surface2 border border-bdr"><div class="text-xl font-extrabold text-ok">${a[7]}%</div><div class="text-[11px] text-stext">Success Rate</div></div><div class="p-3 rounded-xl bg-surface2 border border-bdr"><div class="text-xl font-extrabold">${18 + i * 3}</div><div class="text-[11px] text-stext">Missions</div></div><div class="p-3 rounded-xl bg-surface2 border border-bdr"><div class="text-xl font-extrabold">2.4m</div><div class="text-[11px] text-stext">Avg Runtime</div></div><div class="p-3 rounded-xl bg-surface2 border border-bdr"><div class="text-xl font-extrabold text-violet">${240 + i * 17}k</div><div class="text-[11px] text-stext">Tokens/day</div></div></div></div>
<div><h4 class="text-sm font-semibold mb-2">Capabilities</h4><div class="flex flex-wrap gap-2">${["Code analysis", "Autonomous execution", "Multi-repo context", "Tool use", "Self-correction"].map((c) => `<span class="px-2.5 py-1 rounded-md bg-surface2 border border-bdr text-[11px] text-stext touch-target">${c}</span>`).join("")}</div></div>
<div><h4 class="text-sm font-semibold mb-2">Mission History</h4><div class="space-y-2 text-sm">${["Completed security sweep", "Reviewed 12 pull requests", "Updated documentation"].map((h) => `<div class="flex items-center gap-2 text-stext"><i data-lucide="check-circle" class="w-4 h-4 text-ok shrink-0"></i>${h}</div>`).join("")}</div></div>
<div><h4 class="text-sm font-semibold mb-2">Permissions</h4><div class="space-y-1.5 text-sm">${[
        ["Read repositories", true],
        ["Create pull requests", true],
        ["Execute without approval", false],
        ["Access secrets", false],
      ]
        .map(
          ([p, on]) =>
            `<div class="flex items-center justify-between"><span class="text-stext">${p}</span><i data-lucide="${on ? "check" : "x"}" class="w-4 h-4 ${on ? "text-ok" : "text-crit"}"></i></div>`,
        )
        .join("")}</div></div>
${btn(a[3] === "active" ? "Pause Agent" : "Resume Agent", a[3] === "active" ? "pause" : "play", true, `toggleAgent(${i})`)}
</div>`,
  );
}
function toggleAgent(i) {
  AGENTS[i][3] = AGENTS[i][3] === "active" ? "idle" : "active";
  AGENTS[i][4] =
    AGENTS[i][3] === "idle"
      ? "—"
      : AGENTS[i][4] === "—"
        ? "Awaiting mission"
        : AGENTS[i][4];
  closeDrawer();
  toast(
    "Agent " + (AGENTS[i][3] === "active" ? "resumed" : "paused"),
    AGENTS[i][0] + " updated (simulated).",
    "ok",
  );
  if (current === "agents") navigate("agents");
}

function openFinding(i) {
  const f = FINDINGS[i];
  showDrawer(
    drawerHead(f[0], f[2]) +
      `<div class="p-5 space-y-5">
<div class="flex flex-wrap gap-2">${pill(f[1], sevColor[f[1]])}${badge(f[5], statusColor[f[5]])}</div>
<div><h4 class="text-sm font-semibold mb-2">Description</h4><p class="text-sm text-stext bg-surface2 border border-bdr rounded-xl p-3 leading-relaxed">${f[3]}</p></div>
<div><h4 class="text-sm font-semibold mb-2">Affected Repository</h4><div class="font-mono text-sm text-accent">${f[2]}</div></div>
<div><h4 class="text-sm font-semibold mb-2 flex items-center gap-2"><i data-lucide="wrench" class="w-4 h-4 text-ok"></i>Suggested Remediation</h4><p class="text-sm text-stext bg-ok/5 border border-ok/20 rounded-xl p-3 leading-relaxed">${f[4]}</p></div>
<div class="p-3 rounded-xl bg-surface2 border border-bdr text-[11px] text-mtext flex items-center gap-2"><i data-lucide="eye-off" class="w-4 h-4 shrink-0"></i>Actual secrets and sensitive values are never displayed.</div>
<div class="flex gap-2 flex-wrap">${btn("Mark Resolved", "check", true, `resolveFinding(${i})`)}${btn("Assign Agent", "bot", false, `assignFinding(${i})`)}</div></div>`,
  );
}
function resolveFinding(i) {
  FINDINGS[i][5] = "resolved";
  closeDrawer();
  toast(
    "Finding resolved",
    FINDINGS[i][0] + " marked resolved (simulated).",
    "ok",
  );
  if (current === "security") navigate("security");
}
function assignFinding(i) {
  FINDINGS[i][5] = "triaged";
  closeDrawer();
  toast("Agent assigned", "Security Auditor assigned (simulated).", "violet");
  if (current === "security") navigate("security");
}

function openDoc(i) {
  const d = DOCS[i];
  showDrawer(
    drawerHead(d[0], d[3]) +
      `<div class="p-5 space-y-4"><div class="flex items-center gap-3"><div class="w-11 h-11 rounded-xl bg-accent/10 flex items-center justify-center"><i data-lucide="${d[2]}" class="w-5 h-5 text-accent"></i></div><p class="text-sm text-stext">${d[1]}</p></div><div class="bg-surface2 border border-bdr rounded-xl p-4 text-sm text-stext leading-relaxed space-y-3"><p><span class="text-ptext font-semibold">Overview.</span> This document is maintained by the Documentation Agent and kept in sync with the codebase in this simulated workspace.</p><p>Sections cover purpose, ownership, key flows, operational notes, and change history. Regenerate anytime from the Documentation page to refresh content.</p></div>${btn("Regenerate with AI", "sparkles", true, "closeDrawer();generateDocs()")}</div>`,
  );
}

let cmdkItems = [],
  cmdkIdx = 0;
function buildCmdkList() {
  const input = get("cmdkInput").value.trim().toLowerCase();
  cmdkItems = NAV.filter(
    ([k, l]) => l.toLowerCase().includes(input) || k.includes(input),
  ).map(([k, l, i]) => ({
    key: k,
    label: l,
    icon: i,
    action: () => {
      closeCmdk();
      navigate(k);
    },
  }));
  if (!renderConnectedSection) {
  cmdkItems.push({
    key: "quick",
    label: "Quick Create",
    icon: "plus",
    action: () => {
      closeCmdk();
      openQuick();
    },
  });
  cmdkItems.push({
    key: "scan",
    label: "Scan Repositories",
    icon: "radar",
    action: () => {
      closeCmdk();
      runRepoScan();
    },
  });
  cmdkItems.push({
    key: "deploy",
    label: "New Deployment",
    icon: "rocket",
    action: () => {
      closeCmdk();
      newDeploy();
    },
  });
  cmdkItems.push({
    key: "workflow",
    label: "Run Workflow",
    icon: "play",
    action: () => {
      closeCmdk();
      runWorkflow();
    },
  });
  cmdkItems.push({
    key: "mission",
    label: "New AI Mission",
    icon: "brain-circuit",
    action: () => {
      closeCmdk();
      navigate("ai");
      setTimeout(() => document.getElementById("missionTitle")?.focus(), 100);
    },
  });
  }
  cmdkItems = cmdkItems.filter(
    (item) =>
      item.label.toLowerCase().includes(input) || item.key.includes(input),
  );
  cmdkIdx = 0;
  renderCmdkList();
}
function renderCmdkList() {
  const list = document.getElementById("cmdkList");
  list.innerHTML = cmdkItems
    .map(
      (item, i) =>
        `<button onclick="runCommand(${i})" class="cmdk-item w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm ${i === cmdkIdx ? "bg-accent/15 text-accent" : "text-stext hover:bg-surface2"} touch-target"><i data-lucide="${item.icon}" class="w-4 h-4 shrink-0"></i><span>${item.label}</span></button>`,
    )
    .join("");
  refreshIcons();
}

const phone = () => window.matchMedia("(width < 768px)").matches;
const get = (id) => document.getElementById(id);
let navTrigger;

function buildNav() {
  get("nav").innerHTML = NAV.map(
    ([key, label, icon]) => `
    <button onclick="navigate('${key}')" data-key="${key}" aria-label="${label}" title="${label}" class="nav-item flex items-center gap-3 px-3 py-2.5 rounded-lg text-stext hover:bg-surface2 w-full">
      <i data-lucide="${icon}" class="w-5 h-5 shrink-0"></i><span class="nav-text">${label}</span><span class="nav-ind"></span>
    </button>`,
  ).join("");
  get("bottomNav").innerHTML =
    primarySections
      .map(
        ([key, label, icon]) => `
    <button onclick="navigate('${key}')" data-key="${key}" class="nav-btn">
      <i data-lucide="${icon}"></i><span>${label}</span>
      ${!renderConnectedSection && (key === "ai" || key === "notif") ? '<span class="nav-count" aria-hidden="true"></span>' : ""}
    </button>`,
      )
      .join("") +
    `
    <button id="moreBtn" onclick="openMobileSidebar()" aria-controls="sidebar" aria-expanded="false" class="nav-btn">
      <i data-lucide="ellipsis"></i><span>More</span>
    </button>`;
}

function updateNav() {
  document
    .querySelectorAll("#nav [data-key], #bottomNav [data-key]")
    .forEach((button) => {
      const active = button.dataset.key === current;
      button.classList.toggle("active", active);
      if (active) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });
  get("moreBtn").classList.toggle(
    "active",
    !primarySections.some(([key]) => key === current),
  );
  if (renderConnectedSection) return;
  const counts = {
    ai: MISSIONS.filter((m) => m[4] === "running").length,
    notif: APPROVALS.length + unread,
  };
  for (const [key, count] of Object.entries(counts)) {
    const badge = document.querySelector(
      `#bottomNav [data-key="${key}"] .nav-count`,
    );
    badge.textContent = count;
    badge.hidden = !count;
  }
}

function updateBottomNavBadges() {
  updateNav();
}

function openMobileSidebar() {
  if (!phone() || get("sidebar").classList.contains("open")) return;
  navTrigger = document.activeElement;
  get("sidebar").classList.add("open");
  get("sidebar").setAttribute("role", "dialog");
  get("sidebar").setAttribute("aria-modal", "true");
  get("sidebar").setAttribute("aria-labelledby", "sectionsTitle");
  get("moreBtn").setAttribute("aria-expanded", "true");
  get("navScrim").hidden = false;
  get("mainContent").inert = get("bottomNav").inert = true;
  get("closeSections").focus();
}

function closeMobileSidebar(restoreFocus = true) {
  if (!get("sidebar").classList.contains("open")) return;
  get("mainContent").inert = get("bottomNav").inert = false;
  get("sidebar").classList.remove("open");
  get("sidebar").removeAttribute("aria-modal");
  get("sidebar").removeAttribute("aria-labelledby");
  get("sidebar").setAttribute("role", "navigation");
  get("moreBtn").setAttribute("aria-expanded", "false");
  get("navScrim").hidden = true;
  if (restoreFocus) navTrigger?.focus();
}

function syncSidebar() {
  if (!phone()) closeMobileSidebar(false);
  const sidebar = get("sidebar");
  const compact = matchMedia("(width < 1100px)").matches;
  const expanded = sidebar.dataset.mode
    ? sidebar.dataset.mode === "expanded"
    : !compact;
  sidebar.classList.toggle("rail", !expanded);
  get("collapseBtn").setAttribute("aria-expanded", String(expanded));
}

function collapseSidebar() {
  const sidebar = get("sidebar");
  sidebar.dataset.mode = sidebar.classList.contains("rail")
    ? "expanded"
    : "rail";
  syncSidebar();
}

function openDialog(id) {
  const dialog = get(id);
  if (!dialog.open) dialog.showModal();
}

function closeDialog(id) {
  get(id).close();
}

function openCmdk() {
  get("cmdkInput").value = "";
  buildCmdkList();
  openDialog("cmdk");
  get("cmdkInput").focus();
}
function closeCmdk() {
  closeDialog("cmdk");
}
function runCommand(index) {
  cmdkItems[index]?.action();
}

function refreshControls() {
  document.querySelectorAll("div[onclick], tr[onclick]").forEach((control) => {
    if (control.querySelector("button, a, input, select")) return;
    control.tabIndex = 0;
    if (control.tagName !== "TR") control.setAttribute("role", "button");
  });
  refreshIcons();
}

const chartRenderers = {
  command: renderCharts,
  ai: renderAiChart,
  security: renderSecChart,
  analytics: renderAnalyticsCharts,
};

function navigate(key, { preserveScroll = key === current } = {}) {
  const section = NAV.find(([id]) => id === key);
  if (!section) return;
  const content = get("content");
  const scrollTop = preserveScroll ? content.scrollTop : 0;
  destroyCharts();
  closeMobileSidebar(false);
  if (!renderConnectedSection) {
    closeBell();
    closeQuick();
  }
  current = key;
  get("breadcrumb").textContent = section[1];
  if (renderConnectedSection) {
    renderConnectedSection(key);
    refreshIcons();
  } else {
    content.innerHTML = PAGES[key](missionFilter);
    if (key === "repos") repositoryList = false;
    if (key === "settings") restoreSettings();
    refreshControls();
    chartRenderers[key]?.();
    updateSync();
  }
  updateNav();
  content.scrollTop = scrollTop;
  if (!preserveScroll) content.focus({ preventScroll: true });
}

function handleKeydown(event) {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    if (get("cmdk").open) closeCmdk();
    else if (!document.querySelector("dialog[open]")) {
      closeMobileSidebar();
      openCmdk();
    }
    return;
  }
  if (
    get("cmdk").open &&
    ["ArrowDown", "ArrowUp", "Enter"].includes(event.key)
  ) {
    if (event.key === "Enter" && event.target !== get("cmdkInput")) return;
    event.preventDefault();
    if (event.key === "Enter") runCommand(cmdkIdx);
    else {
      const step = event.key === "ArrowDown" ? 1 : -1;
      cmdkIdx = Math.max(0, Math.min(cmdkIdx + step, cmdkItems.length - 1));
      renderCmdkList();
      get("cmdkInput").focus();
      get("cmdkList").children[cmdkIdx]?.scrollIntoView({ block: "nearest" });
    }
    return;
  }
  if (event.key === "Escape" && !document.querySelector("dialog[open]")) {
    closeMobileSidebar();
    if (get("bellDrop") && !get("bellDrop").classList.contains("hidden")) {
      closeBell();
      get("bellBtn").focus();
    }
  }
  if (event.key === "Tab" && get("sidebar").classList.contains("open")) {
    const items = Array.from(get("sidebar").querySelectorAll("button")).filter(
      (el) => el.getClientRects().length,
    );
    const edge = event.shiftKey ? items[0] : items.at(-1);
    if (document.activeElement === edge) {
      event.preventDefault();
      (event.shiftKey ? items.at(-1) : items[0]).focus();
    }
  }
  if (
    ["Enter", " "].includes(event.key) &&
    event.target.matches('div[role="button"][onclick], tr[onclick]')
  ) {
    event.preventDefault();
    event.target.click();
  }
}

/** @param {((key: import("../app/sections").SectionId) => void) | null} renderSection */
export function mountPAEOC(renderSection = null) {
  renderConnectedSection = renderSection;
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  const handlers = {
    runRepoScan,
    queueMission,
    setMissionFilter,
    filterRepos,
    toggleRepoView,
    filterPRs,
    runWorkflow,
    newDeploy,
    saveAutomation,
    toggleAutomation,
    deployAgent,
    runAudit,
    refreshInfra,
    toggleIntegration,
    addIntegration,
    readEmail,
    composeEmail,
    moveProject,
    addProjectCard,
    generateDocs,
    buildReport,
    decideApproval,
    approveAll,
    switchSettings,
    toggleSwitch,
    saveSettings,
    clearBell,
    toggleBell,
    closeBell,
    openQuick,
    closeQuick,
    closeDrawer,
    openMission,
    decideMission,
    openRepo,
    openPR,
    reviewPR,
    openWorkflow,
    openDeploy,
    openAgent,
    toggleAgent,
    openFinding,
    resolveFinding,
    assignFinding,
    openDoc,
    openMobileSidebar,
    closeMobileSidebar,
    collapseSidebar,
    openCmdk,
    closeCmdk,
    runCommand,
    navigate,
    toast,
  };
  Object.assign(window, handlers);
  buildNav();
  syncSidebar();
  navigate("command");
  window.addEventListener("resize", syncSidebar, options);
  document.addEventListener("keydown", handleKeydown, options);
  get("cmdkInput").addEventListener("input", buildCmdkList, options);
  const clock = setInterval(updateSync, 1000);
  return () => {
    listeners.abort();
    renderConnectedSection = null;
    clearInterval(clock);
    destroyCharts();
    for (const handler of Object.keys(handlers)) delete window[handler];
  };
}
