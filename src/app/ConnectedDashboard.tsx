"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { mountPAEOC } from "../legacy/runtime";
import AccountWorkspace from "../firebase/AccountWorkspace";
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

const shortcuts = [
  ["Work board", "/work", "Capture, track, and archive your work."],
  ["GitHub activity", "/repository", "Review pull requests, CI runs, and deployment records."],
  ["AI missions", "/missions", "Generate release summaries and reopen saved runs."],
  ["Account", "/login", "Sign in or manage your Google session."],
];

function SectionContent({ section }: { section: SectionId }) {
  if (section === "command") return <>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {shortcuts.map(([title, href, description]) => <Link href={href} key={href}
        className="min-w-0 rounded-xl border border-bdr bg-surface p-5 hover:border-violet">
        <h2 className="font-semibold">{title}</h2><p className="mt-2 text-sm text-stext">{description}</p>
      </Link>)}
    </div>
    <section aria-label="Work board overview" className="mt-5 rounded-xl border border-bdr bg-surface p-5">
      <h2 className="mb-3 font-semibold">Work board</h2>
      <Operations board embedded />
    </section>
  </>;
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
  const [section, setSection] = useState<SectionId>("command");

  useEffect(() => {
    const root = container.current;
    if (!root) return;
    root.innerHTML = shell;
    root.querySelector(".workspace-btn")?.parentElement?.remove();
    root.querySelectorAll(".simulation-label,.phase-badge,.user-section,#bellBtn,#bellDrop,#quickCreateBtn,#quickModal,.profile-shortcut,[onclick=\"navigate('command')\"]")
      .forEach(element => element.remove());
    const header = root.querySelector("header");
    header?.insertAdjacentHTML("beforeend", '<a href="/work" class="hidden min-h-12 shrink-0 items-center rounded-lg bg-accent px-3 text-sm font-semibold text-black sm:inline-flex">Work board</a><a href="/login" class="inline-flex min-h-12 shrink-0 items-center rounded-lg border border-bdr px-3 text-sm text-violet">Account</a>');
    const cleanup = mountPAEOC((key: SectionId) => setSection(key));
    setTarget(root.querySelector<HTMLElement>("#content"));
    return () => { cleanup(); root.replaceChildren(); };
  }, []);

  return <>
    <div ref={container} />
    {!target && <main className="p-5"><h1>Command Center</h1><p>Loading workspace…</p><Link href="/login">Account</Link></main>}
    {target && createPortal(<div>
      <h1 className="mb-5 text-2xl font-semibold">{sections.find(([key]) => key === section)?.[1]}</h1>
      <SectionContent key={section} section={section} />
    </div>, target)}
  </>;
}
