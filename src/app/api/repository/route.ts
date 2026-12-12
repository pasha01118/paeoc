import { authorize, respond } from "../../../server/access";

export const dynamic = "force-dynamic";

type Row = { label: string; detail: string; url: string };
type Repository = { full_name: string; html_url: string; default_branch: string };
type Pull = { title: string; number: number; html_url: string };
type Workflow = { name: string; status: string; conclusion: string | null; html_url: string };
type Deployment = { id: number; environment: string; ref: string; created_at: string };

export async function GET(request: Request) {
  try {
    const owner = await authorize(request, "workspace");
    if (owner instanceof Response) return owner;
    const repo = process.env.PAEOC_GITHUB_REPOSITORY?.trim();
    if (!repo || !/^[a-z\d-]+\/[\w.-]+$/i.test(repo)) {
      return respond({ error: "A GitHub repository has not been connected." }, 503);
    }
    const base = "https://api.github.com/repos/" + repo.split("/").map(encodeURIComponent).join("/");
    const token = process.env.PAEOC_GITHUB_TOKEN;
    async function github<T>(suffix: string): Promise<T> {
      const response = await fetch(base + suffix, {
        headers: { Accept: "application/vnd.github+json", ...(token ? { Authorization: "Bearer " + token } : {}) },
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) throw new Error("GitHub returned " + response.status);
      return response.json();
    }

    const results = await Promise.allSettled([
      github<Repository>("").then(r => [{ label: r.full_name, detail: "Default branch: " + r.default_branch, url: r.html_url }]),
      github<Pull[]>("/pulls?state=open&per_page=10").then(items => items.map(r => ({ label: r.title, detail: "#" + r.number, url: r.html_url }))),
      github<{ workflow_runs: Workflow[] }>("/actions/runs?per_page=10").then(({ workflow_runs }) => workflow_runs.map(r => ({ label: r.name, detail: r.conclusion ?? r.status, url: r.html_url }))),
      github<Deployment[]>("/deployments?per_page=10").then(items => items.map(r => ({
        label: r.environment, detail: r.ref + " · " + r.created_at, url: "https://github.com/" + repo + "/deployments",
      }))),
    ]);
    const labels = ["Repository", "Open pull requests", "Recent workflow runs", "Deployment records"];
    return respond({ sections: results.map((item, i) => item.status === "fulfilled"
      ? { label: labels[i], rows: item.value as Row[] }
      : { label: labels[i], error: "GitHub data is unavailable for this section." }) });
  } catch {
    return respond({ error: "Could not load the GitHub repository." }, 503);
  }
}
