import { cloudDraftsEnabled } from "../firebase/config";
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
  pageHeader,
  btn,
  card,
  demoNote,
  kpi,
  statusColor,
  sevColor,
  HEX,
  escapeHtml,
} from "./components";

function filteredMissions(filter) {
  return MISSIONS.map((mission, index) => [mission, index]).filter(
    ([mission]) => filter === "All" || mission[4] === filter.toLowerCase(),
  );
}

export const PAGES = {};
PAGES.command = () => {
  return `
${pageHeader("Command Center", "Unified operational overview of your engineering ecosystem.", btn("Generate Report", "file-text", false, "toast('Report queued','Weekly operational report will be compiled by Reporting Agent. (Simulated)','ok')") + btn("Scan Repositories", "radar", true, "runRepoScan()"))}
${demoNote()}
<div class="kpi-grid grid gap-3 mb-5">
${kpi("Repositories", KPI.repos, "git-branch", "accent", "Across 3 orgs", "+4")}${kpi("Open Pull Requests", KPI.openPRs, "git-pull-request", "violet", "6 need review", "+2")}${kpi("Failed Workflows", KPI.failedWf, "alert-triangle", "crit", "Last 24h", "-1")}${kpi("Active Deployments", KPI.activeDeploys, "rocket", "ok", "2 in progress", "+3")}
${kpi("Security Findings", KPI.vulns, "shield-alert", "crit", "3 critical", "-5")}${kpi("Active AI Agents", KPI.activeAgents, "bot", "violet", "of 12 agents", "+1")}${kpi("Pending Approvals", APPROVALS.length, "clock", "warn", "Avg wait 2h", "")}${kpi("Infra Health", KPI.infraHealth + "%", "server", "ok", "All systems", "+0.2")}
</div>
<div class="grid card-grid gap-4 mb-4">
${card(`<div class="p-5"><div class="flex items-center justify-between mb-4"><h3 class="font-semibold">Operational Overview</h3>${badge("healthy", "ok")}</div><div class="space-y-1">
<div class="flex items-center justify-between py-2.5 border-b border-bdr/60"><span class="text-sm text-stext">Overall Status</span><span class="text-sm font-semibold text-ok">Operational</span></div>
<div class="flex items-center justify-between py-2.5 border-b border-bdr/60"><span class="text-sm text-stext">Last Sync</span><span id="syncTime" class="text-sm font-medium font-mono">--:--:-- UTC</span></div>
<div class="flex items-center justify-between py-2.5 border-b border-bdr/60"><span class="text-sm text-stext">Active Incidents</span><span class="text-sm font-semibold text-warn">1 Minor</span></div>
<div class="pt-3"><div class="flex items-center gap-2 text-sm text-crit mb-2 font-medium"><i data-lucide="alert-octagon" class="w-4 h-4"></i>Critical Alerts</div><div class="space-y-2">
<button onclick="openFinding(0)" class="w-full text-left flex items-start gap-2 p-2.5 rounded-lg bg-crit/5 border border-crit/20 hover:border-crit/40 touch-card touch-target"><i data-lucide="shield-alert" class="w-4 h-4 text-crit mt-0.5 shrink-0"></i><div class="text-xs"><div class="font-medium">SQL injection risk in payments-api</div><div class="text-mtext mt-0.5">Detected 18m ago · Security Auditor</div></div></button>
<button onclick="openWorkflow(3)" class="w-full text-left flex items-start gap-2 p-2.5 rounded-lg bg-crit/5 border border-crit/20 hover:border-crit/40 touch-card touch-target"><i data-lucide="x-circle" class="w-4 h-4 text-crit mt-0.5 shrink-0"></i><div class="text-xs"><div class="font-medium">Workflow failed: auth-service CI</div><div class="text-mtext mt-0.5">Unit test assertion failed</div></div></button>
</div></div></div></div>`)}
${card(`<div class="p-5"><h3 class="font-semibold mb-1">Activity Timeline</h3><p class="text-xs text-mtext mb-3">Recent events across the workspace</p><div class="space-y-3.5 max-h-[340px] overflow-y-auto pr-1">
${[
  [
    "git-commit",
    "accent",
    "Commit pushed to <b>web-platform</b>",
    "feat: add idempotency keys",
    "2m",
  ],
  [
    "git-pull-request",
    "violet",
    "PR #482 opened by sarah-k",
    "Add idempotency keys to payments",
    "5m",
  ],
  [
    "x-circle",
    "crit",
    "Workflow failed in <b>auth-service</b>",
    "Unit test assertion failed",
    "11m",
  ],
  [
    "rocket",
    "ok",
    "Deployment ready for <b>web-platform</b>",
    "Production · paeoc.dev",
    "14m",
  ],
  [
    "shield-alert",
    "crit",
    "Security finding in <b>payments-api</b>",
    "SQL injection risk",
    "18m",
  ],
  [
    "bot",
    "violet",
    "Agent completed mission",
    "QA added 47 tests to checkout-ui",
    "34m",
  ],
  [
    "git-merge",
    "ok",
    "PR #475 merged to main",
    "Upgrade GraphQL schema v2",
    "1h",
  ],
]
  .map(
    ([ic, c, t, s, tm]) =>
      `<div class="flex gap-3 touch-card"><div class="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 touch-target" style="background:${HEX[c]}16;color:${HEX[c]}"><i data-lucide="${ic}" class="w-3.5 h-3.5"></i></div><div class="flex-1 min-w-0"><div class="text-xs leading-tight">${t}</div><div class="text-[11px] text-mtext truncate">${s}</div></div><span class="text-[10px] text-mtext shrink-0">${tm}</span></div>`,
  )
  .join("")}
</div></div>`)}
${card(`<div class="p-5"><h3 class="font-semibold flex items-center gap-2 mb-4"><i data-lucide="brain-circuit" class="w-4 h-4 text-violet"></i>AI Operations</h3>
<div class="stats-grid-4 grid grid-cols-2 gap-3 mb-4">
<div class="p-3 rounded-xl bg-surface2 border border-bdr"><div class="text-2xl font-extrabold text-violet">9</div><div class="text-[11px] text-stext">Running Agents</div></div>
<div class="p-3 rounded-xl bg-surface2 border border-bdr"><div class="text-2xl font-extrabold text-ok">134</div><div class="text-[11px] text-stext">Completed Missions</div></div>
<div class="p-3 rounded-xl bg-surface2 border border-bdr"><div class="text-2xl font-extrabold text-crit">6</div><div class="text-[11px] text-stext">Failed Missions</div></div>
<div class="p-3 rounded-xl bg-surface2 border border-bdr"><div class="text-2xl font-extrabold text-warn">${APPROVALS.length}</div><div class="text-[11px] text-stext">Pending Approvals</div></div></div>
<button onclick="navigate('ai')" class="relative w-full h-16 rounded-xl bg-surface2 border border-bdr overflow-hidden flex items-center justify-center hover:border-violet/40 transition touch-card touch-target"><div class="absolute inset-0 scan-line"></div><div class="text-xs text-violet font-semibold flex items-center gap-2 relative"><i data-lucide="activity" class="w-4 h-4"></i>AI Activity Monitor · Live — Open Mission Control</div></button>
</div>`)}
</div>
<div class="grid card-grid gap-4">
${card(`<div class="p-5"><h3 class="font-semibold mb-1">Engineering Performance</h3><p class="text-xs text-mtext mb-4">Workflow success rate & deployment frequency · 14 days</p><div class="chart-container h-[190px]"><canvas id="perfChart"></canvas></div></div>`, "lg:col-span-2")}
${card(`<div class="p-5"><h3 class="font-semibold mb-1">Open Issue Trend</h3><p class="text-xs text-mtext mb-4">Across all repositories</p><div class="chart-container h-[150px]"><canvas id="issueChart"></canvas></div><div class="stats-grid-6 grid grid-cols-3 gap-2 mt-4 text-center"><div><div class="text-lg font-extrabold">4.2m</div><div class="text-[10px] text-mtext">Avg Build</div></div><div><div class="text-lg font-extrabold text-ok">96.4%</div><div class="text-[10px] text-mtext">Success Rate</div></div><div><div class="text-lg font-extrabold text-accent">31</div><div class="text-[10px] text-mtext">Deploys/wk</div></div></div></div>`)}
</div>`;
};

PAGES.ai = (missionFilter = "All") => {
  const running = MISSIONS.filter((m) => m[4] === "running").length;
  return `
${pageHeader("AI Operations", "Mission control for your autonomous AI engineering workforce.", btn("Mission History", "history", false, "document.getElementById('missionTableCard')?.scrollIntoView({behavior:'smooth'})") + btn("New Mission", "plus", true, "document.getElementById('missionTitle')?.focus();document.getElementById('newMissionCard')?.scrollIntoView({behavior:'smooth'})"))}
<div class="mb-4 flex flex-wrap gap-3">
<a href="/missions" class="inline-flex min-h-12 items-center rounded-lg border border-bdr px-3 text-violet">Open AI missions</a>
<a href="/login" class="inline-flex min-h-12 items-center rounded-lg border border-bdr px-3 text-violet">Sign in or manage account</a>
</div>
${demoNote()}
<div class="kpi-grid grid gap-3 mb-5">${kpi("Total Missions", 140 + MISSIONS.length - 7, "target", "accent", "All time", "")}${kpi("Running", running, "play-circle", "violet", "Live now", "")}${kpi("Completed", MISSIONS.filter((m) => m[4] === "completed").length + 127, "check-circle", "ok", "95.7% rate", "")}${kpi("Failed", MISSIONS.filter((m) => m[4] === "failed").length + 3, "x-circle", "crit", "Auto-retried", "")}</div>
<div class="grid card-grid gap-4 mb-4">
<div id="newMissionCard">${card(`<div class="p-5"><h3 class="font-semibold mb-3">Create Mission</h3><div class="space-y-3">
<div><label for="missionTitle" class="text-xs text-stext mb-1.5 block">Mission Title</label><input id="missionTitle" class="w-full bg-surface2 border border-bdr rounded-lg px-3 py-2.5 text-sm outline-none focus:border-accent/60 touch-target" placeholder="e.g. Audit repository standards" onkeydown="if(event.key==='Enter')queueMission()"></div>
<div class="grid grid-cols-2 gap-3"><div><label for="missionAgent" class="text-xs text-stext mb-1.5 block">Assign Agent</label><select id="missionAgent" class="w-full bg-surface2 border border-bdr rounded-lg px-3 py-2.5 text-sm outline-none focus:border-accent/60 touch-target">${AGENTS.map((a) => `<option>${escapeHtml(a[0])}</option>`).join("")}</select></div>
<div><label for="missionPriority" class="text-xs text-stext mb-1.5 block">Priority</label><select id="missionPriority" class="w-full bg-surface2 border border-bdr rounded-lg px-3 py-2.5 text-sm outline-none touch-target"><option>Critical</option><option selected>High</option><option>Medium</option><option>Low</option></select></div></div>
<div><label for="missionRepo" class="text-xs text-stext mb-1.5 block">Target Repository</label><select id="missionRepo" class="w-full bg-surface2 border border-bdr rounded-lg px-3 py-2.5 text-sm outline-none touch-target">${REPOS.map((r) => `<option>${r[0]}</option>`).join("")}</select></div>
<button onclick="queueMission()" class="w-full inline-flex justify-center items-center gap-2 px-3.5 py-2.5 rounded-lg text-sm font-semibold bg-accent hover:bg-orange-600 text-white shadow-lg shadow-accent/20 touch-target"><i data-lucide="send" class="w-4 h-4"></i>Queue Mission</button>
${cloudDraftsEnabled ? '<button id="openCloudDrafts" class="min-h-12 w-full rounded-lg border border-bdr px-3 py-2 text-sm font-semibold hover:bg-surface2">Cloud mission drafts</button>' : ""}
<p class="text-[11px] text-mtext flex gap-1.5"><i data-lucide="shield-check" class="w-3.5 h-3.5 shrink-0 mt-0.5"></i>Critical actions always require human approval in this simulated queue.</p>
</div></div>`)}</div>
${card(`<div class="p-5"><h3 class="font-semibold mb-1">AI Activity Monitor</h3><p class="text-xs text-mtext mb-4">Agent token throughput · simulated live feed</p><div class="chart-container h-[220px]"><canvas id="aiChart"></canvas></div></div>`, "lg:col-span-2")}
</div>
<div id="missionTableCard">${card(`<div class="p-5"><div class="flex flex-wrap items-center justify-between gap-3 mb-4"><h3 class="font-semibold">Mission Queue & History</h3><div class="flex gap-1.5 text-xs flex-wrap">${["All", "Running", "Completed", "Failed", "Queued"].map((t) => `<button onclick="setMissionFilter('${t}')" aria-pressed="${missionFilter === t}" class="px-2.5 py-1.5 rounded-md font-medium touch-target ${missionFilter === t ? "bg-accent/15 text-accent" : "text-mtext hover:bg-surface2"}">${t}</button>`).join("")}</div></div>
<div class="overflow-x-auto table-responsive"><table class="w-full text-sm min-w-[640px]"><thead><tr class="text-left border-b border-bdr text-stext"><th class="pb-3 font-medium">Mission</th><th class="pb-3 font-medium">Agent</th><th class="pb-3 font-medium">Repo</th><th class="pb-3 font-medium">Priority</th><th class="pb-3 font-medium">Status</th><th class="pb-3 font-medium">Duration</th><th class="pb-3"></th></tr></thead><tbody id="missionsBody">${missionRows(missionFilter)}</tbody></table></div>
<div class="table-card space-y-2">
${filteredMissions(missionFilter)
  .map(
    ([m, i]) =>
      `<button onclick="openMission(${i})" class="w-full text-left p-3 rounded-xl bg-surface2 border border-bdr touch-card touch-target"><div class="flex items-start justify-between gap-2"><div class="font-medium">${escapeHtml(m[0])}</div>${badge(m[4], statusColor[m[4]])}</div><div class="text-[11px] text-mtext mt-1 flex flex-wrap gap-3"><span>${m[1]}</span><span class="font-mono">${m[2]}</span><span>${pill(m[3], sevColor[m[3]] || "stext")}</span><span>Duration: ${m[6]}</span></div><div class="text-[11px] text-stext mt-1 truncate">${m[7]}</div></button>`,
  )
  .join("")}
</div>
${filteredMissions(missionFilter).length === 0 ? '<p class="text-center text-sm text-mtext py-8">No missions match this filter.</p>' : ""}
</div>`)}</div>`;
};

function missionRows(missionFilter) {
  const list = filteredMissions(missionFilter);
  if (!list.length)
    return `<tr><td colspan="7" class="py-8 text-center text-mtext text-sm">No ${missionFilter.toLowerCase()} missions.</td></tr>`;
  return list
    .map(
      ([m, i]) =>
        `<tr class="border-b border-bdr/40 hover:bg-surface2/60 transition cursor-pointer touch-card" onclick="openMission(${i})"><td class="py-3 pr-4"><div class="font-medium max-w-[280px] truncate">${escapeHtml(m[0])}</div><div class="text-[11px] text-mtext">Started ${m[5]}</div></td><td class="py-3 pr-4 text-stext whitespace-nowrap">${m[1]}</td><td class="py-3 pr-4 font-mono text-xs text-stext">${m[2]}</td><td class="py-3 pr-4">${pill(m[3], sevColor[m[3]] || "stext")}</td><td class="py-3 pr-4">${badge(m[4], statusColor[m[4]])}</td><td class="py-3 pr-4 font-mono text-xs text-stext">${m[6]}</td><td class="py-3"><i data-lucide="chevron-right" class="w-4 h-4 text-mtext"></i></td></tr>`,
    )
    .join("");
}

PAGES.repos = () => `
${pageHeader("Repositories", "Manage and monitor all connected code repositories.", btn("Table View", "table", false, "toggleRepoView(this)") + btn("Scan All", "radar", true, "runRepoScan()"))}
${demoNote()}
<div class="flex flex-wrap items-center gap-2 mb-4">
<div class="flex items-center gap-2 bg-surface2 border border-bdr rounded-lg px-3 py-2 flex-1 min-w-[220px] touch-target"><i data-lucide="search" class="w-4 h-4 text-mtext"></i><input id="repoSearch" aria-label="Search repositories" oninput="filterRepos()" class="bg-transparent text-sm outline-none flex-1 touch-target" placeholder="Search repositories, language, owner type…"></div>
<select id="repoLanguage" aria-label="Repository language" onchange="filterRepos()" class="filter-select"><option value="">All Languages</option>${repoOptions(2)}</select>
<select id="repoHealth" aria-label="Repository health" onchange="filterRepos()" class="filter-select"><option value="">All Health</option>${repoOptions(7)}</select>
<span id="repoCount" class="text-xs text-mtext">${REPOS.length} repositories</span></div>
<div id="repoGrid" class="card-grid grid gap-4">${repoCards(REPOS.map((r, i) => i))}</div>`;

function repoOptions(field) {
  return [...new Set(REPOS.map((repo) => repo[field]))]
    .sort()
    .map(
      (value) =>
        `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`,
    )
    .join("");
}

export function repoList(indices) {
  if (!indices.length) return repoCards(indices);
  return `<div class="repo-list">${indices
    .map((index) => {
      const [name, owner, language, branch, issues, prs, updated, health] =
        REPOS[index];
      return `<button class="repo-list-row" onclick="openRepo(${index})">
      <strong>${name}</strong><span>${owner} · ${language}</span><span>${branch}</span>
      <span>${issues} issues · ${prs} PRs</span><span>${updated}</span>${badge(health, statusColor[health])}
    </button>`;
    })
    .join("")}</div>`;
}

export function repoCards(idxs) {
  if (!idxs.length)
    return `<div class="col-span-full text-center py-14 text-mtext text-sm">No repositories match your search.</div>`;
  return idxs
    .map((i) => {
      const r = REPOS[i];
      return `<div class="bg-surface border border-bdr rounded-2xl p-4 hover:border-accent/40 transition cursor-pointer touch-card touch-target" onclick="openRepo(${i})"><div class="flex items-start justify-between mb-3"><div class="flex items-center gap-2.5"><div class="w-8 h-8 rounded-lg bg-surface2 border border-bdr flex items-center justify-center"><i data-lucide="git-branch" class="w-4 h-4 text-accent"></i></div><div><div class="font-semibold text-sm">${r[0]}</div><div class="text-[11px] text-mtext">${r[1]}</div></div></div>${badge(r[7], statusColor[r[7]])}</div><div class="flex items-center gap-2 text-[11px] text-stext mb-3"><span class="inline-flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-violet"></span>${r[2]}</span><span class="inline-flex items-center gap-1 font-mono"><i data-lucide="git-branch" class="w-3 h-3"></i>${r[3]}</span></div><div class="grid grid-cols-3 gap-2 text-center pt-3 border-t border-bdr/60"><div><div class="text-sm font-bold">${r[4]}</div><div class="text-[10px] text-mtext">Issues</div></div><div><div class="text-sm font-bold">${r[5]}</div><div class="text-[10px] text-mtext">Open PRs</div></div><div><div class="text-sm font-bold text-stext">${r[6]}</div><div class="text-[10px] text-mtext">Activity</div></div></div></div>`;
    })
    .join("");
}

PAGES.prs = () => `
${pageHeader("Pull Requests", "Multi-dimensional AI-assisted code review workspace.", btn("Filters", "filter", false, "document.querySelector('[onclick^=filterPRs]')?.focus()") + btn("Review Queue", "git-pull-request", true, "toast('Review Queue','6 PRs need review. Top item: PR #482. (Simulated)','ok');openPR(0)"))}
${demoNote()}
<div class="stats-grid-6 grid gap-3 mb-5">${[
  ["Open", 14, "warn", "open"],
  ["Draft", 3, "mtext", "draft"],
  ["Review Requested", 6, "violet", "pending"],
  ["Changes", 4, "crit", "changes"],
  ["Approved", 9, "ok", "approved"],
  ["Conflicts", 2, "crit", "conflict"],
]
  .map(
    ([l, v, c, k]) =>
      `<button onclick="filterPRs('${k}')" class="text-left bg-surface border border-bdr rounded-2xl p-3.5 hover:border-bdr touch-card touch-target"><div class="text-xl font-extrabold" style="color:${HEX[c]}">${v}</div><div class="text-[11px] text-stext mt-0.5">${l}</div></button>`,
  )
  .join("")}</div>
${card(`<div class="p-5"><div class="flex items-center justify-between mb-4"><h3 id="prResults" class="font-semibold">Open Pull Requests</h3><button onclick="filterPRs('all')" id="prFilterLabel" class="text-xs text-mtext" aria-label="Clear pull request filters">Showing all</button></div>
<div class="overflow-x-auto table-responsive"><div id="prList" class="space-y-2">${prRows(PRS.map((p, i) => i))}</div></div>
<div class="table-card space-y-2" id="prListCards">
${prCards(PRS.map((p, i) => i))}
</div>
</div>`)}`;

export function prCards(idxs) {
  return (
    idxs
      .map((i) => {
        const p = PRS[i];
        return `<button onclick="openPR(${i})" class="w-full text-left p-4 rounded-xl bg-surface2 border border-bdr touch-card touch-target"><div class="flex items-center gap-3"><div class="w-9 h-9 rounded-lg bg-violet/10 flex items-center justify-center shrink-0"><i data-lucide="git-pull-request" class="w-4 h-4 text-violet"></i></div><div class="flex-1 min-w-0"><div class="flex items-center gap-2"><span class="font-mono text-xs text-mtext">#${p[0]}</span><span class="font-medium text-sm truncate">${p[1]}</span></div><div class="text-[11px] text-mtext mt-0.5 flex items-center gap-2 flex-wrap"><span>${p[2]}</span><span>·</span><span>@${p[3]}</span><span>·</span><span class="font-mono">${p[4]} → ${p[5]}</span></div></div><div class="shrink-0 flex items-center gap-2">${badge(p[7], statusColor[p[7]])}${badge(p[8], statusColor[p[8]])}</div></div></button>`;
      })
      .join("") ||
    '<p class="text-center text-sm text-mtext py-8">No pull requests in this state.</p>'
  );
}

export function prRows(idxs) {
  if (!idxs.length)
    return `<p class="text-center text-sm text-mtext py-8">No pull requests in this state.</p>`;
  return idxs
    .map((i) => {
      const p = PRS[i];
      return `<div class="flex items-center gap-3 p-3 rounded-xl bg-surface2 border border-bdr hover:border-accent/40 transition cursor-pointer touch-card touch-target" onclick="openPR(${i})"><div class="w-9 h-9 rounded-lg bg-violet/10 flex items-center justify-center shrink-0"><i data-lucide="git-pull-request" class="w-4 h-4 text-violet"></i></div><div class="flex-1 min-w-0"><div class="flex items-center gap-2"><span class="font-mono text-xs text-mtext">#${p[0]}</span><span class="font-medium text-sm truncate">${p[1]}</span></div><div class="text-[11px] text-mtext mt-0.5 flex items-center gap-2 flex-wrap"><span>${p[2]}</span><span>·</span><span>@${p[3]}</span><span>·</span><span class="font-mono">${p[4]} → ${p[5]}</span></div></div><div class="hidden md:flex items-center gap-2 shrink-0">${badge(p[7], statusColor[p[7]])}${badge(p[8], statusColor[p[8]])}</div><i data-lucide="chevron-right" class="w-4 h-4 text-mtext shrink-0"></i></div>`;
    })
    .join("");
}

PAGES.cicd = () => `
${pageHeader("CI/CD & Workflows", "Monitor pipeline execution across all repositories.", btn("Repository: web-platform", "git-branch", false, "toast('Repository','Showing web-platform pipelines (simulated).','ok')") + btn("Run Workflow", "play", true, "runWorkflow()"))}
${demoNote()}
<div class="kpi-grid grid gap-3 mb-5">${[
  ["Successful", 218, "ok", "check-circle"],
  [
    "Failed",
    WORKFLOWS.filter((w) => w[6] === "failed").length + 3,
    "crit",
    "x-circle",
  ],
  [
    "Running",
    WORKFLOWS.filter((w) => w[6] === "running").length,
    "violet",
    "loader",
  ],
  ["Cancelled", 3, "mtext", "ban"],
  ["Avg Duration", "4.2m", "accent", "clock"],
]
  .map(
    ([l, v, c, ic]) =>
      `<div class="bg-surface border border-bdr rounded-2xl p-4 flex items-center gap-3 touch-card"><div class="w-9 h-9 rounded-lg flex items-center justify-center touch-target" style="background:${HEX[c]}16;color:${HEX[c]}"><i data-lucide="${ic}" class="w-4 h-4 ${l === "Running" ? "spin" : ""}"></i></div><div><div class="text-lg font-extrabold">${v}</div><div class="text-[11px] text-stext">${l}</div></div></div>`,
  )
  .join("")}</div>
${card(`<div class="p-5"><h3 class="font-semibold mb-4">Execution History</h3>
<div class="overflow-x-auto table-responsive"><table class="w-full text-sm min-w-[680px]"><thead><tr class="text-left border-b border-bdr text-stext"><th class="pb-3 font-medium">Workflow</th><th class="pb-3 font-medium">Run</th><th class="pb-3 font-medium">Branch</th><th class="pb-3 font-medium">Trigger</th><th class="pb-3 font-medium">Duration</th><th class="pb-3 font-medium">Status</th><th class="pb-3"></th></tr></thead><tbody>
${WORKFLOWS.map((w, i) => `<tr class="border-b border-bdr/40 hover:bg-surface2/60 transition cursor-pointer touch-card" onclick="openWorkflow(${i})"><td class="py-3 pr-4 font-medium">${w[0]}</td><td class="py-3 pr-4 font-mono text-xs text-mtext">${w[1]}</td><td class="py-3 pr-4 font-mono text-xs text-stext">${w[2]}</td><td class="py-3 pr-4 text-stext capitalize">${w[4]}</td><td class="py-3 pr-4 font-mono text-xs text-stext">${w[5]}</td><td class="py-3 pr-4">${badge(w[6], statusColor[w[6]])}</td><td class="py-3"><i data-lucide="chevron-right" class="w-4 h-4 text-mtext"></i></td></tr>`).join("")}
</tbody></table></div>
<div class="table-card space-y-2">
${WORKFLOWS.map((w, i) => `<button onclick="openWorkflow(${i})" class="w-full text-left p-4 rounded-xl bg-surface2 border border-bdr touch-card touch-target"><div class="flex items-center justify-between"><div class="font-medium">${w[0]}</div>${badge(w[6], statusColor[w[6]])}</div><div class="text-[11px] text-mtext mt-1 flex flex-wrap gap-4"><span class="font-mono">${w[1]}</span><span class="font-mono">${w[2]}</span><span>${w[4]}</span><span>${w[5]}</span></div>${w[6] === "failed" ? `<div class="text-[11px] text-crit mt-1 font-mono">${w[8]}</div>` : ""}</button>`).join("")}
</div>
</div>`)}`;

PAGES.deploy = () => `
${pageHeader("Deployments", "Track production and preview deployments in real time.", btn("Environments", "layers", false, "toast('Environments','Production, Preview and Staging are configured (simulated).','ok')") + btn("Deploy", "rocket", true, "newDeploy()"))}
${demoNote()}
<div class="kpi-grid grid gap-3 mb-5">${kpi("Production", 12, "globe", "ok", DEPLOYS.filter((d) => d[7] === "healthy").length + " healthy", "")}${kpi("Preview", 24, "eye", "violet", DEPLOYS.filter((d) => d[6] === "building").length + " building", "")}${kpi("Deploy Freq", "31/wk", "trending-up", "accent", "+12%", "")}${kpi("Avg Build", "4m 12s", "timer", "warn", "-8s", "")}</div>
${card(`<div class="p-5"><h3 class="font-semibold mb-4">Recent Deployments</h3>
<div class="overflow-x-auto table-responsive"><table class="w-full text-sm"><thead><tr class="text-left border-b border-bdr text-stext"><th class="pb-3 font-medium">Service</th><th class="pb-3 font-medium">Env</th><th class="pb-3 font-medium">Branch</th><th class="pb-3 font-medium">Commit</th><th class="pb-3 font-medium">Duration</th><th class="pb-3 font-medium">Status</th><th class="pb-3"></th></tr></thead><tbody>
${DEPLOYS.map((d, i) => `<tr class="border-b border-bdr/40 hover:bg-surface2/60 transition cursor-pointer touch-card" onclick="openDeploy(${i})"><td class="py-3 pr-4 font-medium">${d[0]}</td><td class="py-3 pr-4">${pill(d[1], d[1] === "Production" ? "accent" : "violet")}</td><td class="py-3 pr-4 font-mono text-xs text-stext">${d[2]}</td><td class="py-3 pr-4 font-mono text-xs text-stext">${d[3]}</td><td class="py-3 pr-4 font-mono text-xs text-stext">${d[4]}</td><td class="py-3 pr-4">${badge(d[6], statusColor[d[6]])}</td><td class="py-3"><i data-lucide="chevron-right" class="w-4 h-4 text-mtext"></i></td></tr>`).join("")}
</tbody></table></div>
<div class="table-card space-y-2">
${DEPLOYS.map((d, i) => `<button onclick="openDeploy(${i})" class="w-full text-left p-4 rounded-xl bg-surface2 border border-bdr touch-card touch-target"><div class="flex items-center justify-between"><div class="flex items-center gap-2"><span class="font-semibold text-sm">${d[0]}</span>${pill(d[1], d[1] === "Production" ? "accent" : "violet")}</div>${badge(d[6], statusColor[d[6]])}</div><div class="text-[11px] text-mtext mt-1 flex flex-wrap gap-3 font-mono"><span>${d[2]}</span><span>${d[3]}</span><span class="text-accent">${d[5]}</span><span>${d[4]}</span></div><div class="text-[11px] text-stext mt-1">${d[7] !== "—" ? badge(d[7], statusColor[d[7]]) : ""}</div></button>`).join("")}
</div>
</div>`)}`;

PAGES.auto = () => `
${pageHeader("Automations", "Build and manage event-driven operational automations.", btn("Execution History", "history", false, "toast('History','2,209 total automation runs (simulated).','ok')") + btn("New Automation", "plus", true, "document.getElementById('autoName')?.focus()"))}
${demoNote()}
<div class="kpi-grid grid gap-3 mb-5">${kpi("Total", AUTOMATIONS.length, "zap", "accent", "", "")}${kpi("Active", AUTOMATIONS.filter((a) => a[3] === "active").length, "play-circle", "ok", "", "")}${kpi("Paused", AUTOMATIONS.filter((a) => a[3] === "paused").length, "pause-circle", "warn", "", "")}${kpi("Failed", AUTOMATIONS.filter((a) => a[3] === "failed").length, "x-circle", "crit", "", "")}</div>
<div class="grid card-grid gap-4">
${card(`<div class="p-5"><h3 class="font-semibold mb-4">Automation Builder</h3><div class="space-y-3">
<div><label for="autoName" class="text-xs text-stext mb-1.5 block">Automation Name</label><input id="autoName" class="w-full bg-surface2 border border-bdr rounded-lg px-3 py-2.5 text-sm outline-none focus:border-accent/60 touch-target" placeholder="e.g. PR auto-review"></div>
<div class="p-3 rounded-xl bg-surface2 border border-bdr"><div class="text-[11px] text-violet font-bold mb-2 flex items-center gap-1"><i data-lucide="zap" class="w-3.5 h-3.5"></i>TRIGGER</div><select id="autoTrigger" aria-label="Automation trigger" class="w-full bg-bg border border-bdr rounded-lg px-3 py-2 text-sm outline-none touch-target"><option>PR opened</option><option>Issue opened</option><option>Deploy failed</option><option>Schedule — 02:00 UTC</option><option>Schedule — weekly</option></select></div>
<div class="flex justify-center"><i data-lucide="arrow-down" class="w-4 h-4 text-mtext"></i></div>
<div class="p-3 rounded-xl bg-surface2 border border-bdr"><div class="text-[11px] text-warn font-bold mb-2 flex items-center gap-1"><i data-lucide="git-branch" class="w-3.5 h-3.5"></i>CONDITION</div><select id="autoCondition" aria-label="Automation condition" class="w-full bg-bg border border-bdr rounded-lg px-3 py-2 text-sm outline-none touch-target"><option>Repository matches</option><option>Label equals critical</option><option>Branch equals main</option></select></div>
<div class="flex justify-center"><i data-lucide="arrow-down" class="w-4 h-4 text-mtext"></i></div>
<div class="p-3 rounded-xl bg-surface2 border border-bdr"><div class="text-[11px] text-accent font-bold mb-2 flex items-center gap-1"><i data-lucide="play" class="w-3.5 h-3.5"></i>ACTION</div><select id="autoAction" aria-label="Automation action" class="w-full bg-bg border border-bdr rounded-lg px-3 py-2 text-sm outline-none touch-target"><option>Run AI agent</option><option>Create PR</option><option>Notify team</option><option>Rollback deploy</option></select></div>
<div class="flex gap-2 pt-1">${btn("Save Active", "power", true, "saveAutomation()")}</div></div></div>`)}
${card(
  `<div class="p-5"><h3 class="font-semibold mb-4">Active Automations</h3><div class="space-y-2">
${AUTOMATIONS.map((a, i) => `<div class="automation-row flex items-center gap-3 p-3 rounded-xl bg-surface2 border border-bdr touch-card"><div class="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 touch-target" style="background:${HEX[statusColor[a[3]]]}16;color:${HEX[statusColor[a[3]]]}"><i data-lucide="zap" class="w-4 h-4"></i></div><div class="flex-1 min-w-0"><div class="font-medium text-sm truncate">${escapeHtml(a[0])}</div><div class="text-[11px] text-mtext font-mono truncate">${a[1]} → ${a[2]}</div></div><div class="text-right shrink-0 hidden sm:block"><div class="text-xs font-bold">${a[4].toLocaleString()}</div><div class="text-[10px] text-mtext">runs</div></div>${badge(a[3], statusColor[a[3]])}<button aria-label="${a[3] === "active" ? "Pause" : "Activate"} ${escapeHtml(a[0])}" onclick="toggleAutomation(${i})" class="p-1.5 rounded-lg hover:bg-bdr shrink-0 touch-target"><i data-lucide="${a[3] === "active" ? "pause" : "play"}" class="w-4 h-4 text-stext"></i></button></div>`).join("")}
</div></div>`,
  "lg:col-span-2",
)}
</div>`;

PAGES.agents = () => `
${pageHeader("Agent Workforce", "Manage your autonomous AI engineering agents.", btn("Permissions", "key", false, "toast('Permissions','Agents cannot execute critical actions without approval (simulated policy).','warn')") + btn("Deploy Agent", "bot", true, "deployAgent()"))}
${demoNote()}
<div class="kpi-grid grid gap-3 mb-5">${kpi("Total Agents", AGENTS.length, "bot", "violet", "", "")}${kpi("Active", AGENTS.filter((a) => a[3] === "active").length, "activity", "ok", "", "")}${kpi("Idle", AGENTS.filter((a) => a[3] === "idle").length, "pause", "mtext", "", "")}${kpi("Avg Performance", "95.4%", "gauge", "accent", "", "")}</div>
<div class="card-grid grid gap-4">
${AGENTS.map((a, i) => `<div class="bg-surface border border-bdr rounded-2xl p-4 hover:border-violet/40 transition cursor-pointer touch-card touch-target" onclick="openAgent(${i})"><div class="flex items-start justify-between mb-3"><div class="flex items-center gap-2.5"><div class="w-9 h-9 rounded-lg bg-violet/10 flex items-center justify-center relative"><i data-lucide="bot" class="w-[18px] h-[18px] text-violet"></i>${a[3] === "active" ? '<span class="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-ok border-2 border-surface"></span>' : ""}</div><div><div class="font-semibold text-sm">${escapeHtml(a[0])}</div><div class="text-[11px] text-mtext">${a[2]}</div></div></div>${badge(a[3], statusColor[a[3]])}</div><p class="text-xs text-stext leading-relaxed mb-3 min-h-[32px]">${a[1]}</p><div class="text-[11px] text-mtext mb-3 flex items-center gap-1.5"><i data-lucide="target" class="w-3 h-3 shrink-0"></i><span class="truncate">${a[4]}</span></div><div class="flex items-center justify-between pt-3 border-t border-bdr/60"><span class="inline-flex items-center gap-1 text-[11px] text-stext"><i data-lucide="cpu" class="w-3 h-3 text-violet"></i>${a[5]}</span><div class="flex items-center gap-1.5"><div class="w-16 h-1.5 rounded-full bg-surface2 overflow-hidden"><div class="h-full bg-ok" style="width:${a[7]}%"></div></div><span class="text-[11px] font-bold text-ok">${a[7]}%</span></div></div></div>`).join("")}
</div>`;

PAGES.security = () => {
  return `
${pageHeader("Security Center", "Centralized vulnerability and risk management.", btn("Export", "download", false, "toast('Export','Findings exported as simulated JSON.','ok')") + btn("Run Audit", "shield-check", true, "runAudit()"))}
${demoNote()}
<div class="kpi-grid grid gap-3 mb-5">${kpi("Total Findings", FINDINGS.filter((f) => f[5] !== "resolved").length + 6, "shield-alert", "crit", "", "")}${kpi("Critical", FINDINGS.filter((f) => f[1] === "Critical" && f[5] === "open").length + 2, "alert-octagon", "crit", "", "")}${kpi("Secret Alerts", 1, "key-round", "warn", "", "")}${kpi("Security Score", "B+", "award", "ok", "", "")}</div>
<div class="grid card-grid gap-4">
${card(`<div class="p-5"><h3 class="font-semibold mb-1">Risk Severity Distribution</h3><p class="text-xs text-mtext mb-4">Current open findings</p><div class="chart-container h-[220px]"><canvas id="secChart"></canvas></div></div>`)}
${card(
  `<div class="p-5"><h3 class="font-semibold mb-4">Security Findings</h3>
<div class="overflow-x-auto table-responsive"><table class="w-full text-sm min-w-[600px]"><thead><tr class="text-left border-b border-bdr text-stext"><th class="pb-3 font-medium">Finding</th><th class="pb-3 font-medium">Severity</th><th class="pb-3 font-medium">Repository</th><th class="pb-3 font-medium">Status</th><th class="pb-3"></th></tr></thead><tbody>
${FINDINGS.map((f, i) => `<tr class="border-b border-bdr/40 hover:bg-surface2/60 transition cursor-pointer touch-card" onclick="openFinding(${i})"><td class="py-3 pr-4"><div class="font-medium text-sm truncate max-w-[300px]">${f[0]}</div><div class="text-[11px] text-mtext font-mono">${f[2]}</div></td><td class="py-3 pr-4">${pill(f[1], sevColor[f[1]])}</td><td class="py-3 pr-4 font-mono text-xs text-stext">${f[2]}</td><td class="py-3 pr-4">${badge(f[5], statusColor[f[5]])}</td><td class="py-3"><i data-lucide="chevron-right" class="w-4 h-4 text-mtext"></i></td></tr>`).join("")}
</tbody></table></div>
<div class="table-card space-y-2">
${FINDINGS.map((f, i) => `<button onclick="openFinding(${i})" class="w-full text-left p-3 rounded-xl bg-surface2 border border-bdr touch-card touch-target ${f[5] === "resolved" ? "opacity-60" : ""}"><div class="flex items-start gap-3"><div class="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style="background:${HEX[sevColor[f[1]]]}16;color:${HEX[sevColor[f[1]]]}"><i data-lucide="shield-alert" class="w-4 h-4"></i></div><div class="flex-1 min-w-0"><div class="font-medium text-sm truncate">${f[0]}</div><div class="text-[11px] text-mtext mt-0.5 font-mono">${f[2]}</div></div><div class="flex items-center gap-2 shrink-0">${pill(f[1], sevColor[f[1]])}${badge(f[5], statusColor[f[5]])}</div></div></button>`).join("")}
</div>
</div>`,
  "lg:col-span-2",
)}
</div>`;
};

PAGES.infra = () => `
${pageHeader("Infrastructure", "Monitor health across all connected cloud services.", btn("Incidents", "alert-triangle", false, "toast('Incidents','3 minor incidents simulated: Firebase degraded, External APIs warning.','warn')") + btn("Refresh", "refresh-cw", true, "refreshInfra()"))}
${demoNote()}
<div class="card-grid grid gap-4">
${INFRA.map((s) => `<div class="bg-surface border border-bdr rounded-2xl p-4 hover:border-accent/30 transition touch-card"><div class="flex items-start justify-between mb-3"><div class="flex items-center gap-2.5"><div class="w-9 h-9 rounded-lg bg-surface2 border border-bdr flex items-center justify-center"><i data-lucide="${s[7]}" class="w-4 h-4 text-accent"></i></div><div><div class="font-semibold text-sm">${s[0]}</div><div class="text-[11px] text-mtext">${s[1]}</div></div></div><span class="w-2.5 h-2.5 rounded-full mt-1 ${s[3] === "healthy" ? "pulse-dot" : ""}" style="background:${HEX[statusColor[s[3]]]}"></span></div><div class="space-y-1.5 text-xs"><div class="flex justify-between items-center"><span class="text-mtext">Status</span>${badge(s[2], statusColor[s[2]])}</div><div class="flex justify-between"><span class="text-mtext">Health</span><span style="color:${HEX[statusColor[s[3]]]}" class="font-medium capitalize">${s[3]}</span></div><div class="flex justify-between"><span class="text-mtext">Last Check</span><span class="text-stext">${s[4]}</span></div><div class="flex justify-between"><span class="text-mtext">Usage</span><span class="text-stext font-mono text-[11px]">${s[5]}</span></div><div class="flex justify-between pt-1.5 border-t border-bdr/60"><span class="text-mtext">Incidents</span><span class="${s[6] > 0 ? "text-warn" : "text-ok"} font-semibold">${s[6]}</span></div></div></div>`).join("")}
</div>
<div class="mt-4 p-3 rounded-xl bg-surface2 border border-bdr text-[11px] text-mtext flex items-center gap-2 touch-target"><i data-lucide="shield-off" class="w-4 h-4 shrink-0"></i>No real services are connected. All status indicators reflect simulated demonstration data.</div>`;

PAGES.api = () => `
${pageHeader("API & Integrations", "Manage API connections and third-party integrations.", btn("Add Integration", "plus", true, "addIntegration()"))}
${demoNote()}
<div class="card-grid grid gap-4">
${INTEGRATIONS.map((x, i) => `<div class="bg-surface border border-bdr rounded-2xl p-4 touch-card"><div class="flex items-center justify-between mb-3"><div class="flex items-center gap-2.5"><div class="w-9 h-9 rounded-lg bg-surface2 border border-bdr flex items-center justify-center"><i data-lucide="${x[1]}" class="w-4 h-4 text-accent"></i></div><div><div class="font-semibold text-sm">${x[0]}</div><div class="text-[11px] text-mtext">${x[2]}</div></div></div>${badge(x[3], statusColor[x[3]])}</div><div class="flex flex-wrap gap-2">${btn(x[3] === "connected" ? "Pause" : "Connect", x[3] === "connected" ? "pause" : "play", false, `toggleIntegration(${i})`)}<button onclick="toast('Logs','${x[0]} logs: no errors in last 24h (simulated).','ok')" class="flex-1 text-xs text-mtext hover:text-stext font-medium touch-target">View logs</button></div></div>`).join("")}
</div>`;

PAGES.email = () => `
${pageHeader("Email Intelligence", "AI-triaged engineering communications and alerts.", btn("Compose", "pen-line", true, "composeEmail()"))}
${demoNote()}
<div class="kpi-grid grid gap-3 mb-5">${kpi("Unread", EMAILS.filter((e) => !e[5]).length, "mail", "accent", "", "")}${kpi("Auto-triaged", 89, "wand-2", "violet", "", "")}${kpi("Action Required", EMAILS.filter((e) => e[3] === "Critical" || e[3] === "High").length, "alert-circle", "warn", "", "")}${kpi("Archived", 340, "archive", "mtext", "", "")}</div>
${card(`<div class="p-5"><h3 class="font-semibold mb-4">Priority Inbox</h3>
<div class="overflow-x-auto table-responsive"><table class="w-full text-sm"><thead><tr class="text-left border-b border-bdr text-stext"><th class="pb-3 font-medium">From</th><th class="pb-3 font-medium">Subject</th><th class="pb-3 font-medium">Preview</th><th class="pb-3 font-medium">Priority</th><th class="pb-3 font-medium">Time</th><th class="pb-3"></th></tr></thead><tbody>
${EMAILS.map((e, i) => `<tr class="border-b border-bdr/40 hover:bg-surface2/60 transition cursor-pointer touch-card ${e[5] ? "opacity-55" : ""}" onclick="readEmail(${i})"><td class="py-3 pr-4 text-[11px] text-mtext">${e[0]}</td><td class="py-3 pr-4 font-medium text-sm truncate max-w-[200px]">${e[1]}</td><td class="py-3 pr-4 text-[11px] text-mtext truncate max-w-[200px]">${e[2]}</td><td class="py-3 pr-4">${pill(e[3], sevColor[e[3]])}</td><td class="py-3 pr-4 text-[10px] text-mtext">${e[4]}</td><td class="py-3">${!e[5] ? '<span class="w-2 h-2 rounded-full bg-accent shrink-0"></span>' : ""}</td></tr>`).join("")}
</tbody></table></div>
<div class="table-card space-y-2">
${EMAILS.map((e, i) => `<button onclick="readEmail(${i})" class="w-full text-left p-3 rounded-xl bg-surface2 border border-bdr touch-card touch-target ${e[5] ? "opacity-55" : ""}"><div class="flex items-center gap-3"><div class="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style="background:${HEX[sevColor[e[3]]]}16;color:${HEX[sevColor[e[3]]]}"><i data-lucide="mail" class="w-4 h-4"></i></div><div class="flex-1 min-w-0"><div class="flex items-center gap-2"><span class="text-[11px] text-mtext">${e[0]}</span><span class="font-medium text-sm truncate">${e[1]}</span>${!e[5] ? '<span class="w-2 h-2 rounded-full bg-accent shrink-0"></span>' : ""}</div><div class="text-[11px] text-mtext truncate">${e[2]}</div></div><div class="flex items-center gap-2 shrink-0">${pill(e[3], sevColor[e[3]])}<span class="text-[10px] text-mtext">${e[4]}</span></div></div></button>`).join("")}
</div>
</div>`)}`;

PAGES.projects = () => `
${pageHeader("Project Management", "Track engineering initiatives and sprint progress.", btn("New Project", "plus", true, "addProjectCard()"))}
${demoNote()}
<div class="project-board grid gap-4">
${PROJECT_COLS.map((col, ci) => `<div class="bg-surface border border-bdr rounded-2xl p-4"><div class="flex items-center justify-between mb-3"><div class="flex items-center gap-2"><span class="w-2 h-2 rounded-full" style="background:${HEX[col.c]}"></span><span class="font-semibold text-sm">${col.t}</span></div><span class="text-[11px] text-mtext bg-surface2 px-2 py-0.5 rounded-md">${col.items.length}</span></div><div class="space-y-2">${col.items.map((it, ii) => `<div class="p-3 rounded-xl bg-surface2 border border-bdr hover:border-accent/40 transition touch-card"><div class="text-sm font-medium mb-2.5">${it[0]}</div><div class="flex items-center justify-between"><span class="text-[10px] text-mtext font-mono">ENG-${100 + ci * 17 + ii * 13}</span><div class="flex items-center gap-2"><span class="avatar project-avatar" aria-label="Simulated assignee ${it[1]}">${it[1]}</span><button title="Move forward" onclick="moveProject(${ci},${ii})" class="w-6 h-6 rounded-md bg-bg border border-bdr flex items-center justify-center hover:border-accent/50 touch-target"><i data-lucide="arrow-right" class="w-3 h-3 text-stext"></i></button></div></div></div>`).join("") || '<p class="text-[11px] text-mtext text-center py-4">No items</p>'}</div></div>`).join("")}
</div><p class="text-[11px] text-mtext mt-3 flex items-center gap-1.5"><i data-lucide="info" class="w-3.5 h-3.5"></i>Use the arrow on a card to advance it through the board (simulated).</p>`;

PAGES.docs = () => `
${pageHeader("Documentation", "AI-generated and maintained engineering documentation.", btn("Generate Docs", "sparkles", true, "generateDocs()"))}
${demoNote()}
<div class="card-grid grid gap-4">
${DOCS.map((d, i) => `<div class="bg-surface border border-bdr rounded-2xl p-5 hover:border-accent/40 transition cursor-pointer touch-card touch-target" onclick="openDoc(${i})"><div class="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center mb-3"><i data-lucide="${d[2]}" class="w-5 h-5 text-accent"></i></div><div class="font-semibold mb-1">${d[0]}</div><p class="text-xs text-stext mb-3">${d[1]}</p><div class="text-[11px] text-mtext flex items-center gap-1"><i data-lucide="clock" class="w-3 h-3"></i>${d[3]}</div></div>`).join("")}
</div>`;

PAGES.analytics = () => {
  return `
${pageHeader("Analytics & Reports", "Deep insights into engineering operations performance.", btn("Export PDF", "download", false, "toast('Export','Analytics report exported (simulated PDF).','ok')") + btn("Build Report", "bar-chart-3", true, "buildReport()"))}
${demoNote()}
<div class="kpi-grid grid gap-3 mb-5">${kpi("Commits / wk", 342, "git-commit", "accent", "+8%", "")}${kpi("PR Merge Time", "6.4h", "git-merge", "violet", "-12%", "")}${kpi("MTTR", "42m", "wrench", "ok", "-18%", "")}${kpi("Change Failure", "3.2%", "activity", "warn", "-0.4%", "")}</div>
<div class="card-grid grid gap-4">
${card(`<div class="p-5"><h3 class="font-semibold mb-4">Commit Activity · 30 days</h3><div class="chart-container h-[200px]"><canvas id="aChart1"></canvas></div></div>`)}
${card(`<div class="p-5"><h3 class="font-semibold mb-4">Deployments by Environment</h3><div class="chart-container h-[200px]"><canvas id="aChart2"></canvas></div></div>`)}
</div>`;
};

PAGES.notif = () => `
${pageHeader("Notifications & Approvals", "Review pending actions requiring human approval.", btn("Approve All", "check-check", true, "approveAll()"))}
${demoNote()}
<div class="kpi-grid grid gap-3 mb-5">${kpi("Pending", APPROVALS.length, "clock", "warn", "", "")}${kpi("Approved Today", 23, "check-circle", "ok", "", "")}${kpi("Rejected", 2, "x-circle", "crit", "", "")}${kpi("Unread", 7, "bell", "accent", "", "")}</div>
${card(`<div class="p-5"><h3 class="font-semibold mb-4">Pending Approvals</h3><div class="space-y-2">
${APPROVALS.length ? APPROVALS.map((a, i) => `<div class="flex flex-wrap items-center gap-3 p-3 rounded-xl bg-surface2 border border-bdr touch-card"><div class="w-9 h-9 rounded-lg bg-violet/10 flex items-center justify-center shrink-0"><i data-lucide="bot" class="w-4 h-4 text-violet"></i></div><div class="flex-1 min-w-0"><div class="font-medium text-sm">${escapeHtml(a[0])}</div><div class="text-[11px] text-mtext font-mono">${a[1]}</div></div>${pill(a[2], sevColor[a[2]])}<div class="approval-actions flex gap-1.5 shrink-0"><button onclick="decideApproval(${i},true)" class="px-3 py-1.5 rounded-lg bg-ok/10 text-ok text-xs font-bold hover:bg-ok/20 touch-target">Approve</button><button onclick="decideApproval(${i},false)" class="px-3 py-1.5 rounded-lg bg-crit/10 text-crit text-xs font-bold hover:bg-crit/20 touch-target">Reject</button></div></div>`).join("") : '<div class="text-center py-10"><i data-lucide="check-circle" class="w-8 h-8 text-ok mx-auto mb-3"></i><p class="text-sm font-medium">All caught up</p><p class="text-xs text-mtext mt-1">No pending approvals.</p></div>'}
</div></div>`)}`;

PAGES.settings = () => `
${pageHeader("Settings", "Configure your operations center preferences.", "")}
${demoNote()}
<div class="grid card-grid gap-4">
<div class="space-y-1">${["Profile", "Workspace", "AI Agents", "Notifications", "Security", "Integrations", "Billing"].map((t, i) => `<button onclick="switchSettings(this,'${t}')" class="settings-tab w-full text-left px-3 py-2.5 rounded-lg text-sm ${i === 0 ? "bg-accent/15 text-accent font-semibold" : "text-stext hover:bg-surface2"} touch-target">${t}</button>`).join("")}
<div class="mt-4 p-3 rounded-xl bg-surface2 border border-bdr text-[11px] text-mtext leading-relaxed">Phase 1 frontend only. Settings are stored locally in this demo session and never sent to a server.</div></div>
${card(`<div class="p-5 lg:col-span-2"><h3 id="settingsTitle" class="font-semibold mb-4">Profile Settings</h3><div class="space-y-4">
<div class="flex items-center gap-4"><span class="avatar large" aria-hidden="true">AM</span><div>${btn("Change Avatar", "upload", false, "toast('Avatar','Avatar picker is simulated in Phase 1.','warn')")}<p class="text-[11px] text-mtext mt-1.5">PNG or JPG, up to 2MB</p></div></div>
<div class="grid grid-cols-1 sm:grid-cols-2 gap-3"><div><label for="setName" class="text-xs text-stext mb-1.5 block">Full Name</label><input id="setName" value="Alex Mercer" class="w-full bg-surface2 border border-bdr rounded-lg px-3 py-2.5 text-sm outline-none focus:border-accent/60 touch-target"></div><div><label for="setRole" class="text-xs text-stext mb-1.5 block">Role</label><input id="setRole" value="Principal Engineer" class="w-full bg-surface2 border border-bdr rounded-lg px-3 py-2.5 text-sm outline-none focus:border-accent/60 touch-target"></div></div>
<div><label for="setEmail" class="text-xs text-stext mb-1.5 block">Email</label><input id="setEmail" value="alex@paeoc.dev" class="w-full bg-surface2 border border-bdr rounded-lg px-3 py-2.5 text-sm outline-none focus:border-accent/60 touch-target"></div>
${[
  ["Two-Factor Authentication", "Add an extra layer of security", true],
  ["Autonomous Agent Actions", "Require approval for critical actions", true],
  [
    "Email Intelligence Triage",
    "Auto-label and summarise incoming mail",
    false,
  ],
]
  .map(
    ([t, d, on]) =>
      `<div class="flex items-center justify-between p-3 rounded-xl bg-surface2 border border-bdr touch-card"><div><div class="text-sm font-medium">${t}</div><div class="text-[11px] text-mtext mt-0.5">${d}</div></div><button role="switch" aria-label="${t}" aria-checked="${on}" data-on="${on}" onclick="toggleSwitch(this)" class="switch w-11 h-6 rounded-full relative shrink-0 touch-target ${on ? "bg-ok" : "bg-bdr"}"><span class="switch-knob absolute top-0.5 ${on ? "right-0.5" : "left-0.5"} w-5 h-5 rounded-full bg-white shadow"></span></button></div>`,
  )
  .join("")}
<div class="pt-2">${btn("Save Changes", "check", true, "saveSettings()")}</div>
</div></div>`)}
</div>`;
