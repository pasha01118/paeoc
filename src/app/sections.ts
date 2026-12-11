export const sections = [
  ["command", "Command Center", "layout-dashboard"],
  ["ai", "AI Operations", "brain-circuit"],
  ["repos", "Repositories", "git-branch"],
  ["prs", "Pull Requests", "git-pull-request"],
  ["cicd", "CI/CD & Workflows", "workflow"],
  ["deploy", "Deployments", "rocket"],
  ["auto", "Automations", "zap"],
  ["agents", "Agent Workforce", "bot"],
  ["security", "Security Center", "shield-check"],
  ["infra", "Infrastructure", "server"],
  ["api", "API & Integrations", "plug"],
  ["email", "Email Intelligence", "mail"],
  ["projects", "Project Management", "kanban"],
  ["docs", "Documentation", "book-open"],
  ["analytics", "Analytics & Reports", "bar-chart-3"],
  ["notif", "Notifications & Approvals", "bell-ring"],
  ["settings", "Settings", "settings"],
] as const;
export type SectionId = (typeof sections)[number][0];

export const primarySections = [
  ["command", "Home", "home"],
  ["ai", "Missions", "brain-circuit"],
  ["repos", "Repositories", "git-branch"],
  ["notif", "Alerts", "bell"],
] as const satisfies ReadonlyArray<readonly [SectionId, string, string]>;
