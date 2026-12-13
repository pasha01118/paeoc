"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { cloudDraftsEnabled } from "./config";

type Task = { id: string; title: string; state: string };
type Section = { label: string; error?: string; rows?: { label: string; detail: string; url?: string }[] };
const statusNames = { todo: "To do", doing: "In progress", done: "Done", archived: "Archived" };
const control = "min-h-12 rounded-lg border border-bdr bg-surface px-3 disabled:opacity-50";

export default function Operations({ board, embedded = false, section, provider = "github" }: { board: boolean; embedded?: boolean; section?: string; provider?: "github" | "vercel" }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [title, setTitle] = useState("");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const current = useRef(0);
  const pending = useRef<{ id: string; title: string } | null>(null);
  const endpoint = board ? "/api/tasks" : provider === "vercel" ? "/api/vercel" : "/api/repository";

  useEffect(() => {
    if (!cloudDraftsEnabled) return;
    let active = true;
    let unsubscribe: (() => void) | undefined;
    import("./drafts").then(({ auth }) => {
      if (!active) return;
      unsubscribe = onAuthStateChanged(auth, account => {
        const generation = ++current.current;
        setUser(account);
        setReady(true);
        setBusy(Boolean(account));
        setTasks([]);
        setSections([]);
        setTitle("");
        pending.current = null;
        setMessage("");
        if (!account) return;
        request(account, endpoint)
          .then(data => {
            if (current.current !== generation) return;
            if (board) setTasks(data.tasks);
            else setSections(data.sections);
          })
          .catch(error => { if (current.current === generation) setMessage(error.message); })
          .finally(() => { if (current.current === generation) setBusy(false); });
      });
    }).catch(() => { if (active) setMessage("Could not initialize your session."); });
    return () => { active = false; current.current++; unsubscribe?.(); };
  }, [endpoint, board]);

  async function action(method: "GET" | "POST" | "PATCH", body?: object, itemId?: string) {
    if (!user || busy) return;
    const generation = current.current;
    setBusy(true);
    setMessage("");
    try {
      const data = await request(user, endpoint, method, body);
      if (current.current !== generation) return;
      if (method === "POST") {
        setTasks(previous => [data.task, ...previous.filter(item => item.id !== data.task.id)].slice(0, 50));
        setTitle("");
        pending.current = null;
      } else if (method === "PATCH") {
        setTasks(previous => previous.map(item => item.id === itemId ? { ...item, state: data.state } : item));
      } else if (board) {
        setTasks(data.tasks);
      } else {
        setSections(data.sections);
      }
    } catch (error) {
      if (current.current === generation) setMessage(error instanceof Error ? error.message : "Request failed.");
    } finally {
      if (current.current === generation) setBusy(false);
    }
  }

  const Container = embedded ? "div" : "main";
  return <Container className={embedded ? "space-y-5" : "mx-auto max-w-5xl space-y-5 px-4 py-10 sm:px-8"}>
    {!embedded && <nav aria-label="Workspace" className="flex flex-wrap gap-4 text-violet"><Link href="/">Dashboard</Link><Link href="/login">Account</Link></nav>}
    {!embedded && <h1 className="text-2xl font-semibold">{board ? "Work board" : "GitHub activity"}</h1>}
    {!cloudDraftsEnabled && <p>Workspace sign-in is awaiting project configuration.</p>}
    {cloudDraftsEnabled && ready && !user && <Link href="/login" className="text-violet underline">Sign in to continue</Link>}
    {cloudDraftsEnabled && !ready && !message && <p>Checking your session…</p>}
    <p role="status">{busy ? "Working…" : message}</p>
    {user && <button className={control} onClick={() => void action("GET")} disabled={busy}>Refresh</button>}
    {user && board && <>
      <form className="flex flex-wrap items-end gap-2" onSubmit={event => {
        event.preventDefault();
        const clean = title.trim();
        if (!clean || busy) return;
        if (pending.current?.title !== clean) pending.current = { id: crypto.randomUUID(), title: clean };
        void action("POST", pending.current);
      }}>
        <label className="block min-w-0 flex-auto">Work item title
          <input className="mt-1 block min-h-12 w-full rounded-lg border border-bdr bg-surface px-3" maxLength={160} value={title} onChange={event => setTitle(event.target.value)} required />
        </label>
        <button disabled={busy || !title.trim()} className={control}>Add work item</button>
      </form>
      {!busy && !message && !tasks.length && <p>No work items yet.</p>}
      <ul className="space-y-2">
        {tasks.map(task => <li key={task.id} className="grid min-w-0 gap-3 rounded-xl border border-bdr bg-surface p-4 sm:grid-cols-[minmax(0,1fr)_auto]">
          <span className="self-center break-words">{task.title}</span>
          <select aria-label={"Status for " + task.title} value={task.state} className={control} disabled={busy}
            onChange={event => void action("PATCH", { id: task.id, state: event.target.value }, task.id)}>
            {Object.entries(statusNames).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </li>)}
      </ul>
    </>}
    {user && !board && <div className="grid gap-4 lg:grid-cols-2">
      {sections.filter(item => !section || item.label === section).map(section => <section key={section.label} className="min-w-0 space-y-2 rounded-xl border border-bdr bg-surface p-4">
        <h2 className="text-lg font-semibold">{section.label}</h2>
        {section.error && <p>{section.error}</p>}
        {section.rows?.length === 0 && <p>No records returned.</p>}
        <ul>{section.rows?.map((row, index) => <li key={`${row.url ?? row.label}-${index}`} className="border-t border-bdr">
          <div className="min-h-12 break-words py-2">
            {row.url ? <a href={row.url} className="inline-flex min-h-12 items-center text-violet">{row.label}</a> : <span>{row.label}</span>}
            <span className="block text-sm text-stext">{row.detail}</span>
          </div>
        </li>)}</ul>
      </section>)}
    </div>}
  </Container>;
}

async function request(user: User, url: string, method = "GET", payload?: object) {
  const response = await fetch(url, {
    method, cache: "no-store",
    headers: { Authorization: "Bearer " + await user.getIdToken(), ...(payload && { "Content-Type": "application/json" }) },
    body: payload ? JSON.stringify(payload) : undefined,
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error ?? "Request failed.");
  return data;
}
