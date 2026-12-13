export const catalog = [
  { name: "GitHub", category: "Platform", description: "Review repository metadata, pull requests, workflow runs and deployment records.", href: "/repository", action: "Open GitHub activity" },
  { name: "Vercel", category: "Platform", description: "Read recent production and preview deployments for a configured project.", href: "#vercel-activity", action: "View deployments" },
  { name: "Release summary", category: "Skill", description: "Draft a release summary from change notes and revisit saved runs.", href: "/missions", action: "Open AI missions" },
  { name: "Vercel for GitHub", category: "Plugin", description: "Configure automatic builds from GitHub in Vercel.", href: "https://vercel.com/docs/git/vercel-for-github", action: "View setup guide" },
  { name: "GitHub MCP Server", category: "MCP", description: "Connect GitHub to an external MCP client.", href: "https://github.com/github/github-mcp-server", action: "View client setup" },
  { name: "Vercel MCP", category: "MCP", description: "Connect Vercel to an external MCP client.", href: "https://vercel.com/docs/agent-resources/vercel-mcp", action: "View client setup" },
] as const;
