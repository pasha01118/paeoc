"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut, type User } from "firebase/auth";
import { cloudDraftsEnabled } from "./config";

type Run = { id: string; createdAt: string; status: string; result?: string; error?: string };

async function requestMissions(user: User, body?: string) {
  const response = await fetch("/api/missions", {
    method: body ? "POST" : "GET",
    headers: { Authorization: "Bearer " + await user.getIdToken(), ...(body && { "Content-Type": "application/json" }) },
    body,
    cache: "no-store",
  });
  const data = await response.json();
  if (!response.ok && !data.run) throw new Error(data.error ?? "Mission request failed.");
  return data;
}

const button = "min-h-12 rounded-lg border border-bdr px-4 hover:bg-surface2 disabled:opacity-50";
export default function AccountWorkspace({ missions = false, embedded = false }: { missions?: boolean; embedded?: boolean }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [notes, setNotes] = useState("");
  const [runs, setRuns] = useState<Run[]>([]);
  const session = useRef(0);
  const pending = useRef<{ id: string; notes: string } | null>(null);

  useEffect(() => {
    if (!cloudDraftsEnabled) return;
    let active = true;
    let unsubscribe: (() => void) | undefined;
    import("./drafts").then(({ auth }) => {
      if (!active) return;
      unsubscribe = onAuthStateChanged(auth, account => {
        const generation = ++session.current;
        setUser(account);
        setReady(true);
        setBusy(Boolean(missions && account));
        setMessage("");
        setNotes("");
        setRuns([]);
        pending.current = null;
        if (!missions || !account) return;
        requestMissions(account)
          .then(data => { if (generation === session.current) setRuns(data.runs); })
          .catch(error => { if (generation === session.current) setMessage(error.message); })
          .finally(() => { if (generation === session.current) setBusy(false); });
      });
    }).catch(() => { if (active) setMessage("Could not initialize sign-in."); });
    return () => { active = false; session.current++; unsubscribe?.(); };
  }, [missions]);

  async function perform(action: () => Promise<void>, fallback: string) {
    if (busy) return;
    const generation = session.current;
    setMessage("");
    setBusy(true);
    try {
      await action();
    } catch (error) {
      if (generation === session.current) setMessage(error instanceof Error ? error.message : fallback);
    } finally {
      if (generation === session.current) setBusy(false);
    }
  }

  function changeSession() {
    void perform(async () => {
      const { auth } = await import("./drafts");
      try {
        if (user) await signOut(auth);
        else await signInWithPopup(auth, new GoogleAuthProvider());
      } catch (error) {
        const code = typeof error === "object" && error && "code" in error ? error.code : "";
        if (code === "auth/operation-not-allowed") throw new Error("Google sign-in is disabled in Firebase. A workspace administrator must enable it.");
        if (code === "auth/unauthorized-domain") throw new Error("This website is not authorized for Google sign-in in Firebase.");
        if (code === "auth/popup-blocked") throw new Error("Your browser blocked the Google sign-in window. Allow popups for this site and try again.");
        if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") throw new Error("The Google sign-in window was closed.");
        if (code === "auth/network-request-failed") throw new Error("The connection to Firebase failed. Try again when you are online.");
        throw new Error("Could not complete Google sign-in or sign-out.");
      }
    }, "Account request failed.");
  }

  function refreshHistory() {
    if (!user) return;
    const generation = session.current;
    void perform(async () => {
      const data = await requestMissions(user);
      if (generation === session.current) setRuns(data.runs);
    }, "Could not refresh history.");
  }

  function submitNotes() {
    const clean = notes.trim();
    if (!user || !clean || busy) return;
    const generation = session.current;
    if (!pending.current || pending.current.notes !== clean) pending.current = { id: crypto.randomUUID(), notes: clean };
    const body = JSON.stringify(pending.current);
    void perform(async () => {
      const { run } = await requestMissions(user, body);
      if (generation !== session.current) return;
      pending.current = null;
      setRuns(previous => [run, ...previous.filter(item => item.id !== run.id)].slice(0, 20));
    }, "Could not start the mission.");
  }

  const Container = embedded ? "div" : "main";
  return <Container className={embedded ? "space-y-5" : "mx-auto max-w-3xl space-y-5 px-4 py-10"}>
    {!embedded && <nav aria-label="Workspace" className="flex gap-4 text-violet">
      <Link href="/">Dashboard</Link>
      <Link href={missions ? "/login" : "/missions"}>{missions ? "Account" : "AI missions"}</Link>
    </nav>}
    {!embedded && <h1 className="text-2xl font-semibold">{missions ? "AI missions" : "PAEOC sign-in"}</h1>}
    <p role="status">{busy ? "Working…" : message}</p>
    {!cloudDraftsEnabled && <p>Google sign-in is awaiting project setup.</p>}
    {cloudDraftsEnabled && !ready && !message && <p>Checking session…</p>}
    {ready && !missions && <section className="space-y-4 rounded-xl border border-bdr bg-surface p-5">
      {user && <p className="break-words">Signed in as {user.email ?? user.displayName ?? "Google user"}</p>}
      <button disabled={busy} className={button} onClick={changeSession}>{user ? "Sign out" : "Sign in with Google"}</button>
    </section>}
    {ready && missions && !user && <Link href="/login" className="text-violet underline">Sign in to use AI missions</Link>}
    {missions && user && <>
      <form className="space-y-3 rounded-xl border border-bdr bg-surface p-5"
        onSubmit={event => { event.preventDefault(); submitNotes(); }}>
        <label htmlFor="notes" className="block font-medium">Change notes for the release</label>
        <textarea id="notes" className="w-full rounded-lg border border-bdr bg-bg p-3" rows={5} maxLength={6000}
          required value={notes} onChange={event => setNotes(event.target.value)}
          placeholder="Paste the changes to summarize." />
        <p className="text-sm text-stext">Notes are sent to OpenAI. Include only material you can share with the provider.</p>
        <div className="flex flex-wrap gap-3">
          <button disabled={busy || !notes.trim()} className="min-h-12 rounded-lg bg-accent px-4 font-semibold text-black disabled:opacity-50">Draft a release summary</button>
          <button type="button" disabled={busy} className={button} onClick={refreshHistory}>Refresh history</button>
        </div>
      </form>
      <section className="space-y-3" aria-label="Mission history">
        <h2 className="text-lg font-semibold">Recent runs</h2>
        {!runs.length && !busy && <p>No runs to show.</p>}
        {runs.map(run => <article key={run.id} className="rounded-xl border border-bdr bg-surface p-5">
          <p className="mb-2 text-sm text-stext"><time dateTime={run.createdAt}>{run.createdAt.slice(0, 16).replace("T", " ")} UTC</time> · {run.status}</p>
          <p className="whitespace-pre-wrap break-words">{run.result ?? run.error ?? "Run started. Refresh to check for a result."}</p>
        </article>)}
      </section>
    </>}
  </Container>;
}
