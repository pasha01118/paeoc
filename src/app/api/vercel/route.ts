import { authorize, respond } from "../../../server/access";

export const dynamic = "force-dynamic";

type Deployment = {
  uid: string;
  name: string;
  url: string | null;
  state: string;
  target: string | null;
  inspectorUrl?: string;
};

function deploymentLink(deployment: Deployment) {
  const url = deployment.inspectorUrl;
  if (url?.startsWith("https://vercel.com/")) return url;
  if (deployment.url && /^[a-z0-9-]+\.vercel\.app$/i.test(deployment.url)) {
    return "https://" + deployment.url;
  }
  return undefined;
}

export async function GET(request: Request) {
  try {
    const owner = await authorize(request, "workspace");
    if (owner instanceof Response) return owner;
    const token = process.env.PAEOC_VERCEL_TOKEN?.trim();
    const project = process.env.PAEOC_VERCEL_PROJECT_ID?.trim();
    if (!token || !project) return respond({ error: "Vercel is awaiting project and token configuration." }, 503);

    const url = new URL("https://api.vercel.com/v6/deployments");
    url.search = new URLSearchParams({ projectId: project, limit: "10" }).toString();
    const team = process.env.PAEOC_VERCEL_TEAM_ID?.trim();
    if (team) url.searchParams.set("teamId", team);
    const response = await fetch(url, {
      headers: { Authorization: "Bearer " + token },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(8000),
    });
    if (response.status === 401 || response.status === 403) {
      return respond({ error: "Vercel rejected the configured token. Check its scope and expiration." }, 502);
    }
    if (!response.ok) return respond({ error: "Vercel deployments are temporarily unavailable." }, 502);

    const { deployments } = await response.json() as { deployments: Deployment[] };
    return respond({ sections: [{
      label: "Vercel deployments",
      rows: deployments.map(deployment => ({
        label: deployment.name,
        detail: [deployment.state, deployment.target ?? "Preview"].join(" · "),
        url: deploymentLink(deployment),
      })),
    }] });
  } catch {
    return respond({ error: "Could not load Vercel deployments." }, 503);
  }
}
