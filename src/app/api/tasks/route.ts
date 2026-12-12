import { authorize, respond } from "../../../server/access";

export const dynamic = "force-dynamic";
const states = ["todo", "doing", "done", "archived"] as const;

export async function GET(request: Request) {
  try {
    const owner = await authorize(request, "workspace");
    if (owner instanceof Response) return owner;
    const snapshot = await owner.collection("workItems").orderBy("createdAt", "desc").limit(50).get();
    return respond({ tasks: snapshot.docs.map(item => ({ id: item.id, ...item.data() })) });
  } catch {
    return respond({ error: "Could not load your work items." }, 503);
  }
}

export async function POST(request: Request) {
  try {
    const owner = await authorize(request, "workspace");
    if (owner instanceof Response) return owner;
    const raw = await request.text();
    if (raw.length > 4000) return respond({ error: "Request is too large." }, 413);
    const body = await Promise.resolve().then(() => JSON.parse(raw)).catch(() => null);
    const title = typeof body?.title === "string" ? body.title.trim() : "";
    const id = body?.id;
    if (!title || title.length > 160 || typeof id !== "string" || !/^[0-9a-f-]{36}$/i.test(id)) {
      return respond({ error: "A title of 1–160 characters and a valid request ID are required." }, 400);
    }
    const item = owner.collection("workItems").doc(id);
    const task = await owner.firestore.runTransaction(async tx => {
      const previous = await tx.get(item);
      if (previous.exists) return previous.data();
      const next = { title, state: "todo", createdAt: new Date().toISOString() };
      tx.create(item, next);
      return next;
    });
    return respond({ task: { id, ...task } }, 201);
  } catch {
    return respond({ error: "Could not save the work item." }, 503);
  }
}

export async function PATCH(request: Request) {
  try {
    const owner = await authorize(request, "workspace");
    if (owner instanceof Response) return owner;
    const raw = await request.text();
    if (raw.length > 4000) return respond({ error: "Request is too large." }, 413);
    const body = await Promise.resolve().then(() => JSON.parse(raw)).catch(() => null);
    if (typeof body?.id !== "string" || !/^[0-9a-f-]{36}$/i.test(body.id) || !states.includes(body.state)) {
      return respond({ error: "Choose a valid work item and status." }, 400);
    }
    const item = owner.collection("workItems").doc(body.id);
    const found = await owner.firestore.runTransaction(async tx => {
      if (!(await tx.get(item)).exists) return false;
      tx.update(item, { state: body.state });
      return true;
    });
    return found ? respond({ state: body.state }) : respond({ error: "Work item unavailable." }, 404);
  } catch {
    return respond({ error: "Could not update the work item." }, 503);
  }
}
