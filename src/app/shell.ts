// Existing PAEOC shell, retained during migration of the interactive views.
export const shell = `
<div id="app" class="flex glow">

<!-- MOBILE BOTTOM NAVIGATION -->
<nav id="bottomNav" aria-label="Primary navigation"></nav>

<!-- SIDEBAR -->
<aside id="sidebar" tabindex="-1" class="bg-sidebar/95 border-r border-bdr flex flex-col transition-all duration-300 shrink-0 z-30 fixed top-0 left-0 h-full" role="navigation" aria-label="Main navigation">
  <div class="flex items-center gap-3 px-4 h-16 border-b border-bdr shrink-0">

    <div class="w-9 h-9 rounded-[10px] bg-gradient-to-br from-[#FF6A00] to-[#7C2D12] flex items-center justify-center shrink-0 shadow-lg shadow-accent/25"><i data-lucide="hexagon" class="w-5 h-5 text-white"></i></div>
    <div class="logo-text sb-label overflow-hidden flex-1"><div class="font-extrabold text-[15px] tracking-tight leading-none">PAEOC</div><div class="text-[10px] text-mtext leading-tight mt-1">Engineering Ops Center</div></div>
    <span class="phase-badge sb-label ml-auto text-[9px] font-bold px-1.5 py-0.5 rounded bg-accent/15 text-accent border border-accent/20">PHASE 1</span>
  </div>
  <div class="px-3 py-3 border-b border-bdr shrink-0">
    <button class="workspace-btn w-full flex items-center gap-2 px-2.5 py-2 rounded-lg bg-surface2 hover:bg-bdr transition text-left" onclick="toast('Workspace','Production Workspace is active. 12 members connected (simulated).','ok')">
      <div class="w-6 h-6 rounded bg-violet/20 flex items-center justify-center shrink-0"><i data-lucide="box" class="w-3.5 h-3.5 text-violet"></i></div>
      <div class="sb-label flex-1 overflow-hidden"><div class="text-xs font-medium leading-none truncate">Production Workspace</div><div class="text-[10px] text-mtext mt-1">12 members · 48 repos</div></div>
      <i data-lucide="chevrons-up-down" class="sb-label w-3.5 h-3.5 text-mtext shrink-0"></i>
    </button>
  </div>
  <div class="mobile-drawer-heading"><h2 id="sectionsTitle">All sections</h2><button id="closeSections" onclick="closeMobileSidebar()" aria-label="Close navigation"><i data-lucide="x"></i></button></div>
  <nav id="nav" class="flex-1 overflow-y-auto py-2 px-2 space-y-0.5" aria-label="Sections"></nav>
  <div class="border-t border-bdr p-3 shrink-0 user-section">
    <div class="sb-label px-2 pb-2 flex items-center justify-between text-[10px] text-mtext"><span>FRONTEND ONLY</span><span class="text-ok flex items-center gap-1"><span class="w-1.5 h-1.5 rounded-full bg-ok pulse-dot"></span>Simulated</span></div>
    <button onclick="navigate('settings')" class="w-full flex items-center gap-2.5 px-1.5 py-1.5 rounded-lg hover:bg-surface2 transition touch-target">
      <span class="avatar" aria-hidden="true">AM</span>
      <div class="sb-label flex-1 overflow-hidden text-left"><div class="text-xs font-semibold leading-none truncate">Alex Mercer</div><div class="text-[10px] text-mtext mt-1">Principal Engineer</div></div>
      <i data-lucide="settings" class="sb-label w-4 h-4 text-mtext shrink-0"></i>
    </button>
  </div>
</aside>

<!-- MAIN CONTENT AREA -->
<div id="mainContent" class="flex-1 flex flex-col overflow-hidden min-w-0">
  <header class="h-[var(--header-h)] glass border-b border-bdr flex items-center gap-3 shrink-0 z-20 px-4" role="banner">
    <button id="collapseBtn" class="p-2 rounded-lg hover:bg-surface2 transition shrink-0 touch-target" onclick="collapseSidebar()" aria-label="Toggle sidebar" aria-controls="sidebar" aria-expanded="true"><i data-lucide="panel-left" class="w-5 h-5 text-stext"></i></button>
    <span class="mobile-brand font-extrabold tracking-tight">PAEOC</span>
    <span class="simulation-label">Simulated</span>
    <div id="breadcrumb" class="hidden lg:flex items-center gap-2 text-sm text-mtext shrink-0 min-w-0" aria-label="Breadcrumb"></div>
    <div class="flex-1 flex justify-center max-w-md mx-auto">
      <button id="cmdkBtn" aria-label="Search commands" class="w-full flex items-center gap-2 px-3 py-2 rounded-lg bg-surface2 border border-bdr hover:border-accent/40 transition text-mtext text-sm touch-target" onclick="openCmdk()">
        <i data-lucide="search" class="w-4 h-4"></i><span class="hidden sm:inline">Search or run command…</span><kbd class="ml-auto hidden sm:inline text-[10px] bg-bg border border-bdr rounded px-1.5 py-0.5 font-mono">Ctrl K</kbd>
      </button>
    </div>
    <div class="flex items-center gap-1.5 shrink-0 relative">
      <button class="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-surface2 border border-bdr" onclick="navigate('command')"><span class="w-2 h-2 rounded-full bg-ok pulse-dot"></span><span class="text-xs text-stext font-medium">Operational</span></button>
      <button id="bellBtn" class="relative p-2 rounded-lg hover:bg-surface2 transition touch-target" onclick="toggleBell()" aria-label="Notifications" aria-controls="bellDrop" aria-expanded="false"><i data-lucide="bell" class="w-5 h-5 text-stext"></i><span id="bellBadge" class="absolute top-1 right-1 min-w-[16px] h-4 px-0.5 bg-accent text-white text-[9px] rounded-full flex items-center justify-center font-bold">7</span></button>
      <div id="bellDrop" class="hidden absolute right-0 top-full w-80 md:w-88 bg-surface border border-bdr rounded-xl shadow-2xl overflow-hidden z-50 mt-1">
        <div class="px-4 py-3 border-b border-bdr flex items-center justify-between"><span class="text-sm font-semibold">Notifications</span><button onclick="clearBell()" class="text-[11px] text-accent font-medium touch-target">Mark all read</button></div>
        <div class="p-2 space-y-1 max-h-72 overflow-y-auto">
          <div class="p-2.5 rounded-lg hover:bg-surface2 flex gap-2.5 touch-card" onclick="navigate('security');closeBell()"><span class="w-2 h-2 rounded-full bg-crit mt-1.5 shrink-0"></span><div><p class="text-xs font-medium">Critical security finding in payments-api</p><p class="text-[11px] text-mtext">SQL injection risk · 18m ago</p></div></div>
          <div class="p-2.5 rounded-lg hover:bg-surface2 flex gap-2.5 touch-card" onclick="navigate('notif');closeBell()"><span class="w-2 h-2 rounded-full bg-warn mt-1.5 shrink-0"></span><div><p class="text-xs font-medium">5 approvals pending</p><p class="text-[11px] text-mtext">Agents awaiting human review</p></div></div>
          <div class="p-2.5 rounded-lg hover:bg-surface2 flex gap-2.5 touch-card" onclick="openPR(0);closeBell()"><span class="w-2 h-2 rounded-full bg-violet mt-1.5 shrink-0"></span><div><p class="text-xs font-medium">PR #482 review requested</p><p class="text-[11px] text-mtext">sarah-k · web-platform</p></div></div>
          <div class="p-2.5 rounded-lg hover:bg-surface2 flex gap-2.5 touch-card" onclick="openDeploy(0);closeBell()"><span class="w-2 h-2 rounded-full bg-ok mt-1.5 shrink-0"></span><div><p class="text-xs font-medium">Deployment ready: web-platform</p><p class="text-[11px] text-mtext">Production · paeoc.dev</p></div></div>
        </div>
        <button onclick="closeBell();navigate('notif')" class="w-full py-2.5 text-xs font-medium text-accent bg-surface2 hover:bg-bdr touch-target">View all approvals</button>
      </div>
      <button id="quickCreateBtn" aria-label="Quick Create" class="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-accent hover:bg-orange-600 text-white text-sm font-semibold transition shadow-lg shadow-accent/20 touch-target" onclick="openQuick()"><i data-lucide="plus" class="w-4 h-4"></i><span class="hidden sm:inline">Quick Create</span></button>
      <button aria-label="Profile settings" onclick="navigate('settings')" class="profile-shortcut"><span class="avatar" aria-hidden="true">AM</span></button>
    </div>
  </header>
  <main id="content" tabindex="-1" class="flex-1 overflow-y-auto" role="main"></main>
</div>

<!-- DRAWER OVERLAY -->
<button id="navScrim" hidden onclick="closeMobileSidebar()" tabindex="-1" aria-label="Close navigation"></button>
<dialog id="drawer" class="drawer bg-surface border-l border-bdr shadow-2xl" aria-labelledby="drawerTitle" onclick="if(event.target===this)closeDrawer()"></dialog>

<!-- COMMAND PALETTE -->
<dialog id="cmdk" aria-label="Command palette" onclick="if(event.target===this)closeCmdk()">
  <div class="w-full max-w-xl bg-surface border border-bdr rounded-2xl shadow-2xl overflow-hidden modal-responsive">
    <div class="flex items-center gap-2 px-4 border-b border-bdr"><i data-lucide="search" class="w-4 h-4 text-mtext"></i><input id="cmdkInput" aria-label="Find pages and actions" class="flex-1 bg-transparent py-4 text-sm outline-none placeholder-mtext" placeholder="Type a command or search pages, actions…" autocomplete="off"><button onclick="closeCmdk()" aria-label="Close command palette"><i data-lucide="x" class="mx-auto w-5 h-5"></i></button></div>
    <div id="cmdkList" class="max-h-[380px] overflow-y-auto p-2"></div>
    <div class="px-4 py-2 border-t border-bdr text-[10px] text-mtext flex gap-4"><span>↑↓ Navigate</span><span>↵ Open</span><span>Ctrl+K Toggle</span></div>
  </div>
</dialog>

<!-- QUICK CREATE MODAL -->
<dialog id="quickModal" aria-label="Quick create" onclick="if(event.target===this)closeQuick()">
  <div class="w-full max-w-md bg-surface border border-bdr rounded-2xl shadow-2xl overflow-hidden fade-in modal-responsive">
    <div class="px-5 py-4 border-b border-bdr flex justify-between items-center"><div><h3 class="font-semibold">Quick Create</h3><p class="text-[11px] text-mtext">Create in the simulated workspace</p></div><button onclick="closeQuick()" class="p-1.5 rounded-lg hover:bg-surface2 touch-target" aria-label="Close"><i data-lucide="x" class="w-5 h-5 text-stext"></i></button></div>
    <div class="p-3 quick-create-grid grid-cols-2 sm:grid-cols-3 gap-2">
      <button onclick="closeQuick();navigate('ai');setTimeout(()=>document.getElementById('missionTitle')?.focus(),100)" class="p-4 rounded-xl bg-surface2 border border-bdr hover:border-violet/50 text-left touch-card touch-target"><i data-lucide="brain-circuit" class="w-5 h-5 text-violet mb-2"></i><div class="text-sm font-semibold">AI Mission</div><div class="text-[11px] text-mtext">Queue an agent task</div></button>
      <button onclick="closeQuick();navigate('cicd');runWorkflow()" class="p-4 rounded-xl bg-surface2 border border-bdr hover:border-accent/50 text-left touch-card touch-target"><i data-lucide="play" class="w-5 h-5 text-accent mb-2"></i><div class="text-sm font-semibold">Run Workflow</div><div class="text-[11px] text-mtext">Start CI pipeline</div></button>
      <button onclick="closeQuick();navigate('deploy');newDeploy()" class="p-4 rounded-xl bg-surface2 border border-bdr hover:border-ok/50 text-left touch-card touch-target"><i data-lucide="rocket" class="w-5 h-5 text-ok mb-2"></i><div class="text-sm font-semibold">Deploy</div><div class="text-[11px] text-mtext">Preview deployment</div></button>
      <button onclick="closeQuick();navigate('auto')" class="p-4 rounded-xl bg-surface2 border border-bdr hover:border-warn/50 text-left touch-card touch-target"><i data-lucide="zap" class="w-5 h-5 text-warn mb-2"></i><div class="text-sm font-semibold">Automation</div><div class="text-[11px] text-mtext">Build trigger + action</div></button>
      <button onclick="closeQuick();navigate('docs');generateDocs()" class="p-4 rounded-xl bg-surface2 border border-bdr hover:border-accent/50 text-left touch-card touch-target"><i data-lucide="sparkles" class="w-5 h-5 text-accent mb-2"></i><div class="text-sm font-semibold">Generate Docs</div><div class="text-[11px] text-mtext">AI documentation</div></button>
      <button onclick="closeQuick();navigate('agents');deployAgent()" class="p-4 rounded-xl bg-surface2 border border-bdr hover:border-violet/50 text-left touch-card touch-target"><i data-lucide="bot" class="w-5 h-5 text-violet mb-2"></i><div class="text-sm font-semibold">Deploy Agent</div><div class="text-[11px] text-mtext">Add workforce member</div></button>
    </div>
  </div>
</dialog>

<!-- TOASTS -->
<div id="toasts" role="status" aria-atomic="false" class="fixed bottom-5 right-5 z-[100] space-y-2 w-[340px] max-w-[92vw]"></div>
`;
