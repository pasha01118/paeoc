import { getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import {
  addDoc, collection, deleteDoc, doc, getDocsFromServer, getFirestore,
  limit, orderBy, query, serverTimestamp,
} from "firebase/firestore";
import { firebaseConfig } from "./config";

const app = getApps().find(candidate => candidate.name === "paeoc")
  ?? initializeApp(firebaseConfig, "paeoc");
export const auth = getAuth(app);
const db = getFirestore(app);

export const fields = {
  title: "missionTitle",
  agent: "missionAgent",
  repository: "missionRepo",
  priority: "missionPriority",
} as const;

export type Draft = Record<keyof typeof fields, string>;
export type SavedDraft = Draft & { id: string };

function drafts(uid: string) {
  return collection(db, "users", uid, "missionDrafts");
}

export async function listDrafts(uid: string): Promise<SavedDraft[]> {
  const snapshot = await getDocsFromServer(query(drafts(uid), orderBy("createdAt", "desc"), limit(25)));
  return snapshot.docs.map(item => {
    const { title, agent, repository, priority } = item.data();
    return { id: item.id, title, agent, repository, priority };
  });
}

export async function saveDraft(uid: string, draft: Draft): Promise<void> {
  await addDoc(drafts(uid), { ...draft, createdAt: serverTimestamp() });
}

export async function removeDraft(uid: string, id: string): Promise<void> {
  await deleteDoc(doc(drafts(uid), id));
}
