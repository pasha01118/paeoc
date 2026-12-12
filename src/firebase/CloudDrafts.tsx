"use client";

import { useEffect, useRef, useState } from "react";
import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import { auth, fields, listDrafts, removeDraft, saveDraft, type Draft, type SavedDraft } from "./drafts";

const buttonStyle = "min-h-12 rounded-lg border border-bdr px-3 py-2 text-sm font-medium hover:bg-surface2 disabled:opacity-50";
type MissionField = HTMLInputElement | HTMLSelectElement;
const keys = Object.keys(fields) as (keyof Draft)[];
const field = (key: keyof Draft) => document.getElementById(fields[key]) as MissionField | null;

export default function CloudDrafts({ close }: { close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [uid, setUid] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [items, setItems] = useState<SavedDraft[]>([]);
  const [message, setMessage] = useState("");
  const request = useRef(0);

  useEffect(() => {
    dialog.current?.showModal();
    const unsubscribe = onAuthStateChanged(auth, user => {
      const generation = ++request.current;
      setItems([]);
      setUid(user?.uid ?? null);
      setReady(true);
      setBusy(false);
      setMessage("");
      if (!user) return;
      setBusy(true);
      listDrafts(user.uid)
        .then(result => { if (generation === request.current) setItems(result); })
        .catch(() => { if (generation === request.current) setMessage("Could not load cloud drafts. Try Refresh."); })
        .finally(() => { if (generation === request.current) setBusy(false); });
    });
    return () => { request.current++; unsubscribe(); };
  }, []);

  async function perform(action: () => Promise<void>, error: string) {
    const generation = request.current;
    setBusy(true);
    setMessage("");
    try {
      await action();
    } catch {
      if (generation === request.current) setMessage(error);
    } finally {
      if (generation === request.current) setBusy(false);
    }
  }

  async function refresh(account: string) {
    const generation = request.current;
    const result = await listDrafts(account);
    if (generation === request.current && auth.currentUser?.uid === account) setItems(result);
  }

  function storeDraft() {
    if (!uid) return;
    const draft = Object.fromEntries(keys.map(key => [key, field(key)?.value.trim() ?? ""])) as Draft;
    if (!draft.title || draft.title.length > 160 || keys.some(key => !draft[key])) {
      setMessage("Enter a mission title of 1–160 characters and select the agent, repository, and priority.");
      return;
    }
    void perform(async () => {
      const generation = request.current;
      await saveDraft(uid, draft);
      try {
        await refresh(uid);
        if (generation === request.current) setMessage("Draft saved.");
      } catch {
        if (generation === request.current) setMessage("Draft saved. Use Refresh to update the list.");
      }
    }, "Could not confirm the save. Refresh before trying again.");
  }

  function load(draft: SavedDraft) {
    for (const key of keys) {
      const input = field(key);
      if (!input || (input instanceof HTMLSelectElement && !Array.from(input.options).some(option => option.value === draft[key]))) {
        setMessage("This draft contains a selection unavailable in the current demo.");
        return;
      }
    }
    for (const key of keys) field(key)!.value = draft[key];
    dialog.current?.close();
    requestAnimationFrame(() => field("title")?.focus());
  }

  return (
    <dialog ref={dialog} aria-labelledby="cloud-drafts-title" onClose={close}
      className="m-auto max-h-[85dvh] w-[min(34rem,calc(100%-2rem))] overflow-y-auto rounded-xl border border-bdr bg-surface p-5 text-ptext">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="cloud-drafts-title" className="text-lg font-semibold">Cloud mission drafts</h2>
        <button className={buttonStyle} onClick={() => dialog.current?.close()}>Close</button>
      </div>
      <p className="my-3 text-sm text-stext">Save the mission form to your private Firebase workspace. A draft only fills the form when you reopen it.</p>
      <p role="status" className="mb-3 text-sm text-stext">{busy ? "Working…" : message || (!ready ? "Checking sign-in…" : "")}</p>
      {ready && !uid && <button className={buttonStyle} disabled={busy}
        onClick={() => void perform(async () => { await signInWithPopup(auth, new GoogleAuthProvider()); },
          "Google sign-in did not complete. Check that popups are allowed and try again.")}>Sign in with Google</button>}
      {uid && <>
        <div className="flex flex-wrap gap-2">
          <button className={buttonStyle} disabled={busy} onClick={storeDraft}>Save current form</button>
          <button className={buttonStyle} disabled={busy}
            onClick={() => void perform(() => refresh(uid), "Could not refresh cloud drafts.")}>Refresh</button>
          <button className={buttonStyle} disabled={busy}
            onClick={() => void perform(() => signOut(auth), "Could not sign out.")}>Sign out</button>
        </div>
        <h3 className="mb-2 mt-5 text-sm font-semibold">Latest 25 drafts</h3>
        {!items.length && !busy && <p className="text-sm text-stext">No drafts to show.</p>}
        <ul className="space-y-2">
          {items.map(draft => <li key={draft.id} className="rounded-lg border border-bdr p-3">
            <p className="break-words text-sm font-medium">{draft.title}</p>
            <p className="mb-2 break-words text-xs text-stext">{draft.repository} · {draft.priority}</p>
            <div className="flex flex-wrap gap-2">
              <button className={buttonStyle} disabled={busy} onClick={() => load(draft)}>Load into form</button>
              <button className={buttonStyle} disabled={busy}
                onClick={() => {
                  if (!window.confirm("Delete this saved draft?")) return;
                  void perform(async () => {
                    const generation = request.current;
                    await removeDraft(uid, draft.id);
                    if (generation === request.current) setItems(previous => previous.filter(item => item.id !== draft.id));
                  }, "Could not delete the draft.");
                }}>Delete</button>
            </div>
          </li>)}
        </ul>
      </>}
    </dialog>
  );
}
