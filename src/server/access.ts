import { getBackend } from "./firebase";

export const respond = (body: object, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

export async function authorize(request: Request, access: "missions" | "workspace" = "missions") {
  const token = request.headers.get("Authorization")?.match(/^Bearer ([^\s]+)$/i)?.[1];
  if (!token) return respond({ error: "Sign in to access this workspace." }, 401);
  const configured = access === "missions" ? process.env.PAEOC_AI_ALLOWED_UIDS : process.env.PAEOC_WORKSPACE_UIDS ?? process.env.PAEOC_AI_ALLOWED_UIDS;
  const allowed = new Set((configured ?? "").split(",").map(uid => uid.trim()).filter(Boolean));
  if (!allowed.size) return respond({ error: "Access is awaiting administrator setup." }, 503);

  const backend = getBackend();
  const user = await backend.auth.verifyIdToken(token).catch(() => null);
  if (!user) return respond({ error: "Sign in again to continue." }, 401);
  if (!allowed.has(user.uid)) return respond({ error: "This account does not have access." }, 403);
  return backend.db.collection("users").doc(user.uid);
}
