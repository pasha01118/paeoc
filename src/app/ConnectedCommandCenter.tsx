import Link from "next/link";
import Operations from "../firebase/Operations";
import type { SectionId } from "./sections";

const cards = [
  ["Repositories", "repos", "text-accent bg-accent/10", "M6 3v12m0 0a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm12-9v2a7 7 0 0 1-7 7H6m12-9a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z", "Browse repository activity"],
  ["Open Pull Requests", "prs", "text-violet bg-violet/10", "M6 6v12m12 0v-5a6 6 0 0 0-6-6h-2m4-4-4 4 4 4M8 4a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm0 16a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm12 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z", "Review open changes"],
  ["Failed Workflows", "cicd", "text-crit bg-crit/10", "M12 3 2 20h20L12 3Zm0 6v4m0 3h.01", "Check recent CI runs"],
  ["Active Deployments", "deploy", "text-ok bg-ok/10", "M5 15c-2 1-2 4-2 6 2 0 5 0 6-2m0-5-2-2 5-6c2-2 5-3 9-3 0 4-1 7-3 9l-6 5-3-3Zm6-5h.01", "View Vercel and GitHub"],
  ["Security Findings", "security", "text-crit bg-crit/10", "M12 22s7-3 7-10V5l-7-3-7 3v7c0 7 7 10 7 10Zm0-14v4m0 3h.01", "No source connected"],
  ["Active AI Agents", "agents", "text-violet bg-violet/10", "M12 4v3m-2-3h4m-9 5h14v10H5zM2 12v4m20-4v4M9 13h.01M15 13h.01", "Open AI operations"],
  ["Pending Approvals", "notif", "text-warn bg-warn/10", "M12 8v4l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z", "No source connected"],
  ["Infra Health", "infra", "text-ok bg-ok/10", "M4 4h16v6H4zm0 10h16v6H4zm3-7h.01m0 10h.01", "No source connected"],
] as const;

const panel = "min-w-0 rounded-xl border border-bdr bg-surface p-5";
const link = "inline-flex min-h-12 items-center rounded-lg border border-bdr px-3 text-sm font-semibold hover:border-accent focus-visible:outline focus-visible:outline-accent";

export default function ConnectedCommandCenter({ onNavigate }: { onNavigate: (section: SectionId) => void }) {
  return <>
    <header className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Command Center</h1>
        <p className="mt-1 text-sm text-stext">Unified operational overview of your engineering ecosystem.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Link className={link} href="/missions">Release summaries</Link>
        <Link className={link + " border-accent/40 bg-accent/10 text-accent"} href="/repository">GitHub activity</Link>
      </div>
    </header>

    <section aria-label="Workspace overview" className="kpi-grid mb-5 grid gap-3">
      {cards.map(([title, destination, theme, path, detail]) => <button key={destination} type="button"
        onClick={() => onNavigate(destination)}
        className="group min-w-0 rounded-xl border border-bdr bg-surface p-4 text-left transition hover:border-accent/50 focus-visible:outline focus-visible:outline-accent">
        <span className={"mb-2 flex h-8 w-8 items-center justify-center rounded-lg " + theme}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path} /></svg>
        </span>
        <span className="block text-sm font-semibold">{title}</span>
        <span className="mt-1 block text-xs text-stext">{detail}</span>
      </button>)}
    </section>

    <div className="card-grid mb-4 grid gap-4">
      <section className={panel}>
        <h2 className="mb-1 font-semibold">Operational Overview</h2>
        <p className="mb-4 text-xs text-mtext">Open a workspace area to check its current status.</p>
        <ul className="divide-y divide-bdr/60">
          {([["GitHub", "repos"], ["Vercel", "deploy"], ["Workspace settings", "settings"], ["Integrations", "api"]] as const).map(([label, destination]) =>
            <li key={destination}><button type="button" onClick={() => onNavigate(destination)}
              className="flex min-h-12 w-full items-center justify-between gap-2 text-left text-sm text-stext hover:text-accent focus-visible:outline focus-visible:outline-accent">
              <span>{label}</span><span aria-hidden="true">›</span>
            </button></li>)}
        </ul>
      </section>
      <section className={panel}>
        <h2 className="mb-1 font-semibold">Activity Timeline</h2>
        <p className="mb-3 text-xs text-mtext">Recent records from connected providers.</p>
        <div className="max-h-[340px] space-y-4 overflow-y-auto pr-1">
          <Operations board={false} embedded section="Recent workflow runs" />
          <Operations board={false} embedded provider="vercel" />
        </div>
      </section>
      <section className={panel}>
        <h2 className="mb-1 font-semibold">AI Operations</h2>
        <p className="mb-4 text-xs text-mtext">Generate release summaries or reopen your saved runs.</p>
        <Link className={link + " text-violet"} href="/missions">Open AI missions</Link>
      </section>
    </div>

    <div className="card-grid grid gap-4">
      <section aria-label="Work board overview" className={panel + " lg:col-span-2"}>
        <h2 className="mb-3 font-semibold">Work board</h2>
        <Operations board embedded />
      </section>
      <section className={panel}>
        <h2 className="mb-1 font-semibold">Engineering Performance</h2>
        <p className="mb-4 text-xs text-mtext">Trend charts aren’t available without a reporting source.</p>
        <button className={link} type="button" onClick={() => onNavigate("cicd")}>View workflow records</button>
      </section>
    </div>
  </>;
}
