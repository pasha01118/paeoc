import { after, before, test } from "node:test";
import { readFile } from "node:fs/promises";
import { assertFails, assertSucceeds, initializeTestEnvironment } from "@firebase/rules-unit-testing";
import { collection, deleteDoc, doc, getDoc, getDocs, limit, query, serverTimestamp, setDoc } from "firebase/firestore";

let env;
const validDraft = () => ({
  title: "Review repository",
  agent: "Chief Orchestrator",
  repository: "web-platform",
  priority: "High",
  createdAt: serverTimestamp(),
});

before(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-paeoc",
    firestore: { host: "127.0.0.1", port: 8081, rules: await readFile("firestore.rules", "utf8") },
  });
});
after(async () => { await env?.cleanup(); });

test("owner can create, read, list, and delete their own draft", async () => {
  const owner = env.authenticatedContext("owner").firestore();
  const drafts = collection(owner, "users/owner/missionDrafts");
  const record = doc(drafts, "draft");
  await assertSucceeds(setDoc(record, validDraft()));
  await assertSucceeds(getDoc(record));
  await assertSucceeds(getDocs(query(drafts, limit(25))));
  await assertFails(getDocs(drafts));
  await assertFails(getDocs(query(drafts, limit(26))));
  await assertFails(setDoc(record, validDraft()));
  await assertSucceeds(deleteDoc(record));
});

test("guests and other accounts cannot read or write a user's drafts", async () => {
  for (const context of [env.unauthenticatedContext(), env.authenticatedContext("another")]) {
    const db = context.firestore();
    const drafts = collection(db, "users/owner/missionDrafts");
    await assertFails(getDoc(doc(drafts, "draft")));
    await assertFails(getDocs(query(drafts, limit(25))));
    await assertFails(setDoc(doc(drafts, "draft"), validDraft()));
    await assertFails(deleteDoc(doc(drafts, "draft")));
  }
});

test("draft schema rejects extra fields, invalid priorities, and invalid titles", async () => {
  const db = env.authenticatedContext("owner").firestore();
  const record = doc(db, "users/owner/missionDrafts/invalid");
  for (const update of [{ extra: true }, { priority: "typo" }, { title: "" }, { title: "a".repeat(161) }, { createdAt: new Date(0) }]) {
    await assertFails(setDoc(record, { ...validDraft(), ...update }));
  }
});
