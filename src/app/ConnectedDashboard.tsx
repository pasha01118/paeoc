"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { mountPAEOC } from "../legacy/runtime";
import AccountWorkspace from "../firebase/AccountWorkspace";
import ConnectedCommandCenter from "./ConnectedCommandCenter";
import IntegrationGallery from "./integrations/IntegrationGallery";
import Operations from "../firebase/Operations";
import { sections, type SectionId } from "./sections";
import { shell } from "./shell";

const repositorySections = {
  repos: "Repository",
  prs: "Open pull requests",
  cicd: "Recent workflow runs",
  deploy: "Deployment records",
} as const;

const availability: Partial<Record<SectionId, string>> = {
  auto: "Automation execution is unavailable in this workspace.",
  agents: "The release-summary assistant is available under AI Operations.",
  security: "Security findings are unavailable until a security findings source is connected.",
  infra: "Infrastructure data is unavailable until an infrastructure provider is connected.",
  email: "Email is unavailable until a mail provider is connected.",
  docs: "Documentation generation is unavailable in this workspace.",
  analytics: "Analytics are unavailable until a reporting source is connected.",
  notif: "Notifications and approvals are unavailable until a source is connected.",
};

function SectionContent({ section, onNavigate }: { section: SectionId; onNavigate: (key: SectionId) => void }) {
  if (section === "command") return <ConnectedCommandCenter onNavigate={onNavigate} />;
  if (section === "ai" || section === "settings") return <AccountWorkspace embedded missions={section === "ai"} />;
  if (section === "api") return <IntegrationGallery />;
  if (section === "deploy") return <div className="space-y-5">
    <Operations board={false} embedded provider="vercel" />
    <Operations board={false} embedded section={repositorySections.deploy} />
  </div>;
  if (section === "projects") return <Operations board embedded />;
  if (Object.hasOwn(repositorySections, section)) {
    return <Operations board={false} embedded section={repositorySections[section as keyof typeof repositorySections]} />;
  }
  return <div className="rounded-xl border border-bdr bg-surface p-5 text-stext">
    <p>{availability[section]}</p>
    {section === "agents" && <Link className="mt-3 inline-flex min-h-12 items-center text-violet"
      href="/missions">Open AI missions</Link>}
  </div>;
}

export default function ConnectedDashboard() {
  const container = useRef<HTMLDivElement>(null);
  const [target, setTarget] = useState<HTMLElement | null>(null);
  const navigate = useRef<(key: SectionId) => void>(() => {});
  const [section, setSection] = useState<SectionId>("command");

  useEffect(() => {
    const root = container.current;
    if (!root) return;
    root.innerHTML = shell;
    const workspace = root.querySelector(".workspace-btn");
    workspace?.setAttribute("onclick", "navigate('settings')");
    const workspaceLabels = workspace?.querySelectorAll(".sb-label div");
    if (workspaceLabels?.[0]) workspaceLabels[0].textContent = "Engineering Workspace";
    if (workspaceLabels?.[1]) workspaceLabels[1].textContent = "Workspace settings";
    const profile = root.querySelector(".user-section");
    if (profile) profile.innerHTML = '<a href="/login" class="flex min-h-12 items-center gap-2 rounded-lg px-2 text-sm text-stext hover:bg-surface2" aria-label="Manage your account"><i data-lucide="user" class="h-5 w-5 shrink-0"></i><span class="sb-label">Manage account</span></a>';
    root.querySelectorAll(".simulation-label,.phase-badge,#bellDrop,#quickModal")
      .forEach(element => element.remove());
    const status = root.querySelector('header [onclick="navigate(\'command\')"]');
    status?.querySelector(".pulse-dot")?.remove();
    if (status?.lastElementChild) status.lastElementChild.textContent = "Workspace";
    const bell = root.querySelector("#bellBtn");
    bell?.setAttribute("onclick", "navigate('notif')");
    bell?.removeAttribute("aria-controls");
    bell?.removeAttribute("aria-expanded");
    root.querySelector("#bellBadge")?.remove();
    const create = root.querySelector("#quickCreateBtn");
    create?.insertAdjacentHTML("beforebegin", '<a href="/work" aria-label="Quick Create work item" class="flex items-center gap-1.5 rounded-lg bg-accent px-3 py-2 text-sm font-semibold text-white shadow-lg shadow-accent/20 touch-target"><i data-lucide="plus" class="h-4 w-4"></i><span class="hidden sm:inline">Quick Create</span></a>');
    create?.remove();
    const account = root.querySelector(".profile-shortcut");
    account?.insertAdjacentHTML("beforebegin", '<a href="/login" aria-label="Account" class="inline-flex min-h-12 shrink-0 items-center gap-1 rounded-lg border border-bdr px-2 text-sm text-violet touch-target"><i data-lucide="user" class="h-4 w-4"></i><span class="hidden sm:inline">Account</span></a>');
    account?.remove();
    const cleanup = mountPAEOC((key: SectionId) => setSection(key));
    navigate.current = (key) => root.querySelector<HTMLButtonElement>(`#nav button[data-key="${key}"]`)?.click();
    setTarget(root.querySelector<HTMLElement>("#content"));
    return () => { cleanup(); root.replaceChildren(); };
  }, []);

  return <>
    <div ref={container} />
    {!target && <main className="p-5"><h1>Command Center</h1><p>Loading workspace…</p><Link href="/login">Account</Link></main>}
    {target && createPortal(<div>
      {section !== "command" && <h1 className="mb-5 text-2xl font-semibold">{sections.find(([key]) => key === section)?.[1]}</h1>}
      <SectionContent key={section} section={section} onNavigate={(key) => navigate.current(key)} />
    </div>, target)}
  </>;
}
