import { getBackend } from "../../../server/firebase";
import { generateReleaseSummary } from "../../../server/release-summary";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 45;

const respond = (body: object, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

async function authorize(request: Request) {
  const token = request.headers.get("Authorization")?.match(/^Bearer ([^\s]+)$/i)?.[1];
  if (!token) return respond({ error: "Sign in to access AI missions." }, 401);
  const allowed = new Set((process.env.PAEOC_AI_ALLOWED_UIDS ?? "").split(",").map(uid => uid.trim()).filter(Boolean));
  if (!allowed.size) return respond({ error: "AI missions are awaiting administrator setup." }, 503);

  const backend = getBackend();
  const user = await backend.auth.verifyIdToken(token).catch(() => null);
  if (!user) return respond({ error: "Sign in again to continue." }, 401);
  if (!allowed.has(user.uid)) return respond({ error: "This account does not have AI mission access." }, 403);
  return backend.db.collection("users").doc(user.uid);
}

function unexpected(error: unknown) {
  console.error("PAEOC mission request failed", error instanceof Error ? error.name : "UnknownError");
  return respond({ error: "Mission storage is unavailable. Check history before retrying." }, 503);
}

export async function GET(request: Request) {
  try {
    const user = await authorize(request);
    if (user instanceof Response) return user;
    const history = await user.collection("missionRuns").orderBy("createdAt", "desc").limit(20).get();
    return respond({ runs: history.docs.map(record => ({ id: record.id, ...record.data() })) });
  } catch (error) {
    return unexpected(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await authorize(request);
    if (user instanceof Response) return user;
    if (!process.env.OPENAI_API_KEY || !process.env.OPENAI_MODEL) {
      return respond({ error: "The AI provider is awaiting administrator setup." }, 503);
    }
    if (!request.headers.get("Content-Type")?.startsWith("application/json")) {
      return respond({ error: "Expected JSON." }, 415);
    }
    const raw = await request.text();
    if (raw.length > 16_000) return respond({ error: "Request is too large." }, 413);
    const body = await Promise.resolve().then(() => JSON.parse(raw)).catch(() => null);
    const notes = typeof body?.notes === "string" ? body.notes.trim() : "";
    const id = body?.id;
    if (!notes || notes.length > 6000 || typeof id !== "string" ||
        !/^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i.test(id)) {
      return respond({ error: "Enter release notes of 1–6000 characters and retry." }, 400);
    }

    const createdAt = new Date().toISOString();
    const run = user.collection("missionRuns").doc(id);
    const usage = user.collection("missionQuota").doc(createdAt.slice(0, 10));
    const reserved = await user.firestore.runTransaction(async transaction => {
      const [existing, counter] = await transaction.getAll(run, usage);
      if (existing.exists) return { kind: "existing", record: existing.data() } as const;
      const attempts = (counter.data()?.attempts as number | undefined) ?? 0;
      if (attempts >= 10) return { kind: "limited" } as const;
      transaction.set(usage, { attempts: attempts + 1 });
      transaction.create(run, { createdAt, status: "running", task: "release-summary" });
      return { kind: "new" } as const;
    });
    if (reserved.kind === "existing") return respond({ run: { id, ...reserved.record } });
    if (reserved.kind === "limited") return respond({ error: "Daily limit reached (10 runs per UTC day)." }, 429);

    let result: string;
    try {
      result = await generateReleaseSummary(notes);
    } catch {
      const error = "Could not complete the summary. Try again with a new run.";
      await run.update({ status: "failed", error });
      return respond({ error, run: { id, createdAt, status: "failed", task: "release-summary", error } }, 502);
    }
    await run.update({ status: "completed", result });
    return respond({ run: { id, createdAt, status: "completed", task: "release-summary", result } }, 201);
  } catch (error) {
    return unexpected(error);
  }
}
