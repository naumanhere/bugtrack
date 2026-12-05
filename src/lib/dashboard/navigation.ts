import type { AppRole } from "@/lib/auth/roles";

export type DashboardSection = {
  slug: string;
  label: string;
  group: string;
  icon: string;
  description: string;
  kind: "overview" | "projects" | "team" | "tasks" | "submissions" | "files" | "progress" | "github" | "notifications" | "settings" | "code" | "testing" | "bugs" | "editor" | "ai" | "diff" | "execution";
};

const overview = (role: string): DashboardSection => ({
  slug: "",
  label: "Overview",
  group: "Workspace",
  icon: "layout",
  description: `A focused view of your ${role} workspace. Live project data will appear here when the related modules are connected.`,
  kind: "overview",
});

export const dashboardSections: Record<AppRole, DashboardSection[]> = {
  administrator: [
    overview("administrator"),
    { slug: "projects", label: "Projects", group: "Workspace", icon: "folder", description: "Create and organize project workspaces.", kind: "projects" },
    { slug: "tasks", label: "Tasks", group: "Delivery", icon: "checkSquare", description: "Track the work moving across your projects.", kind: "tasks" },
    { slug: "assign-tasks", label: "Assign tasks", group: "Delivery", icon: "userCheck", description: "Prepare developer and tester assignments.", kind: "tasks" },
    { slug: "submissions", label: "Submissions", group: "Delivery", icon: "inbox", description: "Review submitted development and testing work.", kind: "submissions" },
    { slug: "project-files", label: "Project files", group: "Delivery", icon: "files", description: "Browse project files when storage is connected.", kind: "files" },
    { slug: "team-progress", label: "Team progress", group: "Delivery", icon: "chart", description: "See delivery progress from connected task data.", kind: "progress" },
    { slug: "team-management", label: "Team management", group: "People", icon: "users", description: "Review team membership and role assignments.", kind: "team" },
    { slug: "manage-testers", label: "Manage testers", group: "People", icon: "flask", description: "Review tester accounts and testing assignments.", kind: "team" },
    { slug: "manage-developers", label: "Manage developers", group: "People", icon: "code", description: "Review developer accounts and development assignments.", kind: "team" },
    { slug: "github-integration", label: "GitHub integration", group: "Integrations", icon: "github", description: "Repository integration interface. GitHub access is not connected in this module.", kind: "github" },
    { slug: "notifications", label: "Notifications", group: "Personal", icon: "bell", description: "Your workspace notifications will appear here when the notification module is connected.", kind: "notifications" },
    { slug: "settings", label: "Settings", group: "Personal", icon: "settings", description: "Manage your profile and personal workspace preferences.", kind: "settings" },
  ],
  tester: [
    overview("tester"),
    { slug: "my-tasks", label: "My tasks", group: "Workspace", icon: "checkSquare", description: "Review testing tasks assigned to you.", kind: "tasks" },
    { slug: "assigned-projects", label: "Assigned projects", group: "Workspace", icon: "folder", description: "Open projects assigned to your testing work.", kind: "projects" },
    { slug: "project-files", label: "Project files", group: "Workspace", icon: "files", description: "Browse project files when storage is connected.", kind: "files" },
    { slug: "code-viewer", label: "Code viewer", group: "Testing", icon: "code", description: "Inspect project source after a repository is connected.", kind: "code" },
    { slug: "testing-workspace", label: "Testing workspace", group: "Testing", icon: "flask", description: "Playwright and Vitest workspace interface. No tests run from this page.", kind: "testing" },
    { slug: "test-results", label: "Test results", group: "Testing", icon: "clipboard", description: "Test results will appear when the execution module is connected.", kind: "testing" },
    { slug: "bug-reports", label: "Bug reports", group: "Testing", icon: "bug", description: "Prepare a structured bug report for a project task.", kind: "bugs" },
    { slug: "submissions", label: "Submissions", group: "Testing", icon: "inbox", description: "Review your testing submissions and feedback.", kind: "submissions" },
    { slug: "notifications", label: "Notifications", group: "Personal", icon: "bell", description: "Your workspace notifications will appear here when the notification module is connected.", kind: "notifications" },
    { slug: "settings", label: "Settings", group: "Personal", icon: "settings", description: "Manage your profile and personal workspace preferences.", kind: "settings" },
  ],
  developer: [
    overview("developer"),
    { slug: "my-tasks", label: "My tasks", group: "Workspace", icon: "checkSquare", description: "Review development tasks assigned to you.", kind: "tasks" },
    { slug: "assigned-projects", label: "Assigned projects", group: "Workspace", icon: "folder", description: "Open projects connected to your assigned work.", kind: "projects" },
    { slug: "project-explorer", label: "Project explorer", group: "Workspace", icon: "files", description: "Browse project files when storage is connected.", kind: "files" },
    { slug: "code-editor", label: "Code editor", group: "Development", icon: "code", description: "A Monaco editor surface ready for connected project files.", kind: "editor" },
    { slug: "ai-developer-agent", label: "AI developer agent", group: "Development", icon: "sparkles", description: "Agent workspace interface. AI execution is not connected in this module.", kind: "ai" },
    { slug: "ai-chat", label: "AI chat", group: "Development", icon: "message", description: "A chat workspace interface. No generated responses are simulated.", kind: "ai" },
    { slug: "code-changes", label: "Code changes", group: "Review", icon: "git", description: "Changed files will appear when a repository is connected.", kind: "diff" },
    { slug: "diff-viewer", label: "Diff viewer", group: "Review", icon: "diff", description: "Review code differences after a project file is loaded.", kind: "diff" },
    { slug: "execution-environment", label: "Execution environment", group: "Review", icon: "terminal", description: "Execution console interface. No code is run on this server.", kind: "execution" },
    { slug: "testing-debugging", label: "Testing & debugging", group: "Review", icon: "flask", description: "Testing history and diagnostics will appear when execution is connected.", kind: "testing" },
    { slug: "submissions", label: "Submissions", group: "Review", icon: "inbox", description: "Prepare and track your development submissions.", kind: "submissions" },
    { slug: "notifications", label: "Notifications", group: "Personal", icon: "bell", description: "Your workspace notifications will appear here when the notification module is connected.", kind: "notifications" },
    { slug: "settings", label: "Settings", group: "Personal", icon: "settings", description: "Manage your profile and personal workspace preferences.", kind: "settings" },
  ],
};

export function getDashboardSection(role: AppRole, slug: string) {
  return dashboardSections[role].find((section) => section.slug === slug);
}
