"use client";

import { useState } from "react";
import Operations from "../../firebase/Operations";
import { catalog } from "./catalog";

const categories = ["All", "Platform", "Skill", "Plugin", "MCP"] as const;

export default function IntegrationGallery() {
  const [category, setCategory] = useState<(typeof categories)[number]>("All");
  const [query, setQuery] = useState("");
  const search = query.trim().toLowerCase();
  const matches = catalog.filter(entry =>
    (category === "All" || entry.category === category) &&
    (entry.name + " " + entry.description).toLowerCase().includes(search),
  );

  return <div className="space-y-5">
    <label className="block">Search integrations
      <input type="search" value={query} onChange={event => setQuery(event.target.value)}
        className="mt-1 block min-h-12 w-full rounded-lg border border-bdr bg-surface px-3" />
    </label>
    <div role="group" aria-label="Integration categories" className="flex flex-wrap gap-2">
      {categories.map(item => <button key={item} type="button" aria-pressed={category === item}
        onClick={() => setCategory(item)}
        className="min-h-12 rounded-lg border border-bdr px-3 aria-pressed:border-violet aria-pressed:text-violet">
        {item}
      </button>)}
    </div>
    {matches.length === 0 && <p role="status">No integrations match your search.</p>}
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {matches.map(entry => <article key={entry.name} className="min-w-0 rounded-xl border border-bdr bg-surface p-4">
        <p className="text-sm text-stext">{entry.category}</p>
        <h2 className="mt-1 font-semibold">{entry.name}</h2>
        <p className="mt-2 text-sm text-stext">{entry.description}</p>
        <a href={entry.href} className="mt-2 inline-flex min-h-12 items-center text-violet">{entry.action}</a>
      </article>)}
    </div>
    <section id="vercel-activity" aria-label="Vercel activity" className="rounded-xl border border-bdr bg-surface p-4">
      <h2 className="mb-3 font-semibold">Vercel activity</h2>
      <Operations board={false} embedded provider="vercel" />
    </section>
  </div>;
}
