"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import {
  Activity, AlertTriangle, ArrowRight, Bell, Bug, Check, CheckSquare,
  ChevronRight, CircleCheck, Clock3, Code2, Download, FileCode2, Files,
  FlaskConical, FolderKanban, GitBranch, Inbox, ListTodo, LockKeyhole,
  MessageSquare, Plus, Search, Send, Settings2, ShieldCheck, Sparkles, Terminal,
  Users, X,
} from "lucide-react";
import type { AppRole } from "@/lib/auth/roles";
import { dashboardSections, type DashboardSection } from "@/lib/dashboard/navigation";
import { ThemeToggle } from "@/components/theme-toggle";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => <div className="grid h-[360px] place-items-center rounded-lg bg-[#111613] text-xs text-white/60">Loading code editor…</div>,
});

const roleLabels: Record<AppRole, string> = {
  administrator: "Administrator",
  tester: "Tester",
  developer: "Developer",
};

const overviewStats: Record<AppRole, { label: string; icon: typeof FolderKanban }[]> = {
  administrator: [
    { label: "Total projects", icon: FolderKanban }, { label: "Developers", icon: Code2 },
    { label: "Testers", icon: FlaskConical }, { label: "Active tasks", icon: ListTodo },
    { label: "Completed tasks", icon: CircleCheck }, { label: "Pending submissions", icon: Inbox },
    { label: "Reported bugs", icon: Bug },
  ],
  tester: [
    { label: "Assigned tasks", icon: ListTodo }, { label: "Pending tests", icon: Clock3 },
    { label: "In progress", icon: Activity }, { label: "Completed tests", icon: CircleCheck },
    { label: "Reported bugs", icon: Bug }, { label: "Pending submissions", icon: Inbox },
  ],
  developer: [
    { label: "Assigned tasks", icon: ListTodo }, { label: "Active projects", icon: FolderKanban },
    { label: "In progress", icon: Activity }, { label: "Completed tasks", icon: CircleCheck },
    { label: "Pending submissions", icon: Inbox },
  ],
};

const quickLinks: Record<AppRole, string[]> = {
  administrator: ["projects", "assign-tasks", "submissions"],
  tester: ["my-tasks", "testing-workspace", "bug-reports"],
  developer: ["my-tasks", "code-editor", "submissions"],
};

const quickLabels: Record<AppRole, string[]> = {
  administrator: ["Create a project", "Assign work", "Review submissions"],
  tester: ["View my tasks", "Open testing workspace", "Report a bug"],
  developer: ["View my tasks", "Open code editor", "Prepare a submission"],
};

function EmptyState({ icon: Icon, title, description, action }: { icon: typeof FolderKanban; title: string; description: string; action?: React.ReactNode }) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border)] bg-[var(--background)] px-5 py-8 text-center">
      <span className="grid size-11 place-items-center rounded-xl bg-[var(--muted)] text-[var(--brand-strong)]"><Icon size={20} /></span>
      <h3 className="mt-3 text-sm font-semibold">{title}</h3>
      <p className="mt-1 max-w-md text-xs leading-5 text-[var(--muted-foreground)]">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

function Overview({ role }: { role: AppRole }) {
  const sections = dashboardSections[role];
  const links = quickLinks[role];
  const labels = quickLabels[role];
  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-xs font-medium text-[var(--brand-strong)]">Your workspace</p><h2 className="mt-1 text-2xl font-semibold tracking-tight">{roleLabels[role]} overview</h2><p className="mt-2 max-w-2xl text-sm text-[var(--muted-foreground)]">A clear view of your work. Live project metrics will appear here when the project and task modules are connected.</p></div>
      </section>

      <section aria-label="Workspace metrics" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {overviewStats[role].map(({ label, icon: Icon }) => <article key={label} className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
          <div className="flex items-center justify-between"><p className="text-xs font-medium text-[var(--muted-foreground)]">{label}</p><Icon size={17} className="text-[var(--brand-strong)]" /></div>
          <p className="mt-4 text-2xl font-semibold text-[var(--muted-foreground)]">—</p>
          <p className="mt-1 text-[10px] text-[var(--muted-foreground)]">No live data connected</p>
        </article>)}
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.35fr_.85fr]">
        <article className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
          <div className="flex items-center justify-between"><div><h3 className="text-sm font-semibold">Recent activity</h3><p className="mt-1 text-xs text-[var(--muted-foreground)]">Updates from your workspace</p></div><Activity size={17} className="text-[var(--muted-foreground)]" /></div>
          <div className="mt-5"><EmptyState icon={Activity} title="No activity yet" description="Workspace activity will show here after projects and tasks are connected. No sample activity is being shown." /></div>
        </article>
        <article className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
          <h3 className="text-sm font-semibold">Quick actions</h3><p className="mt-1 text-xs text-[var(--muted-foreground)]">Jump into a workspace area</p>
          <div className="mt-4 space-y-2">
            {links.map((slug, index) => {
              const section = sections.find((item) => item.slug === slug);
              if (!section) return null;
              const Icon = section.kind === "projects" ? FolderKanban : section.kind === "testing" ? FlaskConical : section.kind === "bugs" ? Bug : section.kind === "submissions" ? Inbox : section.kind === "editor" ? Code2 : ListTodo;
              const href = slug ? `${roleHomePath(role)}/${slug}` : roleHomePath(role);
              return <Link key={`${slug}-${index}`} href={href} className="flex items-center gap-3 rounded-lg border border-[var(--border)] px-3 py-3 text-xs font-medium transition hover:border-[var(--brand-strong)]/40 hover:bg-[var(--muted)]"><span className="grid size-8 place-items-center rounded-lg bg-[var(--muted)] text-[var(--brand-strong)]"><Icon size={16} /></span>{labels[index]}<ArrowRight size={14} className="ml-auto text-[var(--muted-foreground)]" /></Link>;
            })}
          </div>
        </article>
      </section>

      <section className="grid gap-4 xl:grid-cols-3">
        <InfoCard icon={FolderKanban} title="Recent projects" message="Projects will appear here when project data is connected." />
        <InfoCard icon={CheckSquare} title="Work in progress" message="Task status and team progress are not connected yet." />
        <InfoCard icon={Inbox} title="Recent submissions" message="Submissions will appear here after the workflow is connected." />
      </section>
    </div>
  );
}

function roleHomePath(role: AppRole) {
  return `/dashboard/${role}`;
}

function InfoCard({ icon: Icon, title, message }: { icon: typeof FolderKanban; title: string; message: string }) {
  return <article className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5"><div className="flex items-center gap-2"><Icon size={16} className="text-[var(--brand-strong)]" /><h3 className="text-sm font-semibold">{title}</h3></div><p className="mt-4 text-xs leading-5 text-[var(--muted-foreground)]">{message}</p></article>;
}

function WorkspaceForm({ kind, onClose }: { kind: "project" | "task" | "bug" | "submission"; onClose: () => void }) {
  const [notice, setNotice] = useState("");
  const titles = { project: "New project", task: "New task", bug: "Report a bug", submission: "Prepare a submission" };
  const fieldClass = "mt-1 h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 text-sm outline-none focus:border-[var(--brand-strong)]";

  return <div className="fixed inset-0 z-[70] grid place-items-center bg-black/45 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section role="dialog" aria-modal="true" aria-labelledby="workspace-form-title" className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-2xl sm:p-6">
      <div className="flex items-start justify-between gap-4"><div><p className="text-xs font-medium text-[var(--brand-strong)]">Workspace form</p><h2 id="workspace-form-title" className="mt-1 text-lg font-semibold">{titles[kind]}</h2></div><button type="button" onClick={onClose} aria-label="Close form" className="grid size-8 place-items-center rounded-lg hover:bg-[var(--muted)]"><X size={17} /></button></div>
      <form className="mt-5 space-y-4" onSubmit={(event) => { event.preventDefault(); setNotice("This form is ready for the next data module, but it is not connected to storage. Nothing was saved."); }}>
        <label className="block text-xs font-medium">{kind === "project" ? "Project name" : kind === "task" ? "Task title" : kind === "bug" ? "Bug title" : "Submission title"}<input required maxLength={120} className={fieldClass} placeholder="Enter a title" /></label>
        {kind === "bug" && <label className="block text-xs font-medium">Severity<select className={fieldClass} defaultValue=""><option value="" disabled>Select severity</option><option>Low</option><option>Medium</option><option>High</option><option>Critical</option></select></label>}
        {kind === "project" && <label className="block text-xs font-medium">Status<select className={fieldClass} defaultValue="Planning"><option>Planning</option><option>Active</option><option>On hold</option></select></label>}
        {kind === "project" && <label className="block text-xs font-medium">Project members<select className={fieldClass} defaultValue=""><option value="">No team members are loaded</option></select></label>}
        {(kind === "task" || kind === "bug" || kind === "submission") && <label className="block text-xs font-medium">Project<select required className={fieldClass} defaultValue=""><option value="" disabled>No project records are connected</option></select></label>}
        {kind === "task" && <div className="grid gap-3 sm:grid-cols-2"><label className="block text-xs font-medium">Priority<select className={fieldClass} defaultValue="Medium"><option>Low</option><option>Medium</option><option>High</option><option>Urgent</option></select></label><label className="block text-xs font-medium">Due date<input type="date" className={fieldClass} /></label></div>}
        {kind === "bug" && <div className="grid gap-3 sm:grid-cols-2"><label className="block text-xs font-medium">Priority<select className={fieldClass} defaultValue="Medium"><option>Low</option><option>Medium</option><option>High</option></select></label><label className="block text-xs font-medium">Related task<input className={fieldClass} placeholder="Task ID (optional)" /></label></div>}
        {kind === "bug" && <div className="grid gap-3 sm:grid-cols-2"><label className="block text-xs font-medium">Expected result<textarea required rows={3} className={`${fieldClass} h-auto py-2`} /></label><label className="block text-xs font-medium">Actual result<textarea required rows={3} className={`${fieldClass} h-auto py-2`} /></label></div>}
        {kind === "bug" && <label className="block text-xs font-medium">Steps to reproduce<textarea required rows={3} className={`${fieldClass} h-auto py-2`} placeholder="1. …" /></label>}
        {kind === "task" && <div className="grid gap-3 sm:grid-cols-2"><label className="block text-xs font-medium">Assign developer<select className={fieldClass} defaultValue=""><option value="">No team members loaded</option></select></label><label className="block text-xs font-medium">Assign tester<select className={fieldClass} defaultValue=""><option value="">No team members loaded</option></select></label></div>}
        {(kind === "bug" || kind === "submission") && <label className="block text-xs font-medium">Related task<input className={fieldClass} placeholder="Optional task reference" /></label>}
        <label className="block text-xs font-medium">{kind === "submission" ? "Work summary" : "Description"}<textarea required rows={4} className={`${fieldClass} h-auto py-2`} placeholder="Add context for the team" /></label>
        {notice && <p role="status" className="rounded-lg bg-[var(--muted)] p-3 text-xs leading-5 text-[var(--muted-foreground)]">{notice}</p>}
        <div className="flex justify-end gap-2 border-t border-[var(--border)] pt-4"><button type="button" onClick={onClose} className="h-9 rounded-lg border border-[var(--border)] px-3 text-xs font-medium hover:bg-[var(--muted)]">Close</button><button className="h-9 rounded-lg bg-[var(--brand)] px-4 text-xs font-semibold text-[#172314]">Review form</button></div>
      </form>
    </section>
  </div>;
}

function WorkspacePage({ section, role, fullName, email }: { section: DashboardSection; role: AppRole; fullName: string | null; email: string | null }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All status");
  const [activeTab, setActiveTab] = useState(() => section.kind === "tasks"
    ? "All tasks"
    : section.kind === "team"
      ? "All members"
      : section.kind === "submissions"
        ? "All submissions"
        : "Overview");
  const [formKind, setFormKind] = useState<"project" | "task" | "bug" | "submission" | null>(null);
  const filterLabels = useMemo(() => ["All status", "Pending", "In progress", "Submitted", "Completed"], []);
  const searchBox = <label className="flex h-10 min-w-[190px] flex-1 items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 text-[var(--muted-foreground)] sm:max-w-xs"><Search size={15} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={`Search ${section.label.toLowerCase()}`} className="w-full bg-transparent text-xs text-[var(--foreground)] outline-none placeholder:text-[var(--muted-foreground)]" /></label>;
  const filterBox = <select aria-label="Filter status" value={filter} onChange={(event) => setFilter(event.target.value)} className="h-10 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 text-xs outline-none">{filterLabels.map((label) => <option key={label}>{label}</option>)}</select>;
  const createButton = (kind: "project" | "task" | "bug" | "submission", label: string) => <button type="button" onClick={() => setFormKind(kind)} className="inline-flex h-10 items-center gap-2 rounded-lg bg-[var(--brand)] px-3.5 text-xs font-semibold text-[#172314] transition hover:brightness-95"><Plus size={15} />{label}</button>;

  return <div className="space-y-6">
    <header className="flex flex-wrap items-end justify-between gap-4"><div><div className="flex items-center gap-2 text-[11px] font-medium text-[var(--brand-strong)]"><span className="rounded-full bg-[var(--brand)]/25 px-2.5 py-1">{roleLabels[role]} workspace</span><ChevronRight size={13} /><span className="text-[var(--muted-foreground)]">{section.group}</span></div><h2 className="mt-3 text-2xl font-semibold tracking-tight">{section.label}</h2><p className="mt-1 max-w-2xl text-sm leading-6 text-[var(--muted-foreground)]">{section.description}</p></div>
      {section.kind === "projects" && role === "administrator" && createButton("project", "New project")}
      {section.kind === "tasks" && role === "administrator" && createButton("task", section.slug === "assign-tasks" ? "Prepare assignment" : "New task")}
      {section.kind === "bugs" && createButton("bug", "New bug report")}
      {section.kind === "submissions" && role !== "administrator" && createButton("submission", role === "tester" ? "Prepare test report" : "Prepare submission")}
    </header>

    {section.kind === "overview" ? <Overview role={role} /> : <>
      {(section.kind === "projects" || section.kind === "tasks" || section.kind === "team" || section.kind === "submissions" || section.kind === "files" || section.kind === "bugs") && <div className="flex flex-wrap items-center gap-2">{searchBox}{filterBox}</div>}
      {section.kind === "projects" && <EmptyState icon={FolderKanban} title={search ? "No matching projects" : "No projects connected"} description={search ? "Clear the search or connect project data to find a project." : "Project creation and lists will use the project data module. No sample projects are shown."} action={role === "administrator" ? createButton("project", "Prepare a project") : undefined} />}
      {section.kind === "tasks" && <div className="space-y-4"><div className="flex flex-wrap gap-2">{["All tasks", "Pending", "Assigned", "In progress", "Submitted", "Under review", "Approved", "Rejected", "Completed"].map((tab) => <button type="button" key={tab} onClick={() => setActiveTab(tab)} className={`rounded-full border px-3 py-1.5 text-[11px] ${activeTab === tab ? "border-[var(--brand-strong)] bg-[var(--brand)]/25 font-semibold" : "border-[var(--border)] text-[var(--muted-foreground)] hover:bg-[var(--muted)]"}`}>{tab}</button>)}</div><EmptyState icon={ListTodo} title={search ? "No matching tasks" : "No task records yet"} description={`The ${activeTab.toLowerCase()} task view is ready. Task records and assignments are not connected, so nothing has been added here.`} action={role === "administrator" ? createButton("task", "Prepare a task") : undefined} /></div>}
      {section.kind === "team" && <div className="space-y-4"><div className="flex gap-2">{["All members", "Testers", "Developers"].map((tab) => <button type="button" key={tab} onClick={() => setActiveTab(tab)} className={`rounded-lg px-3 py-2 text-xs font-medium ${activeTab === tab ? "bg-[var(--brand)]/30" : "border border-[var(--border)] hover:bg-[var(--muted)]"}`}>{tab}</button>)}</div><EmptyState icon={Users} title="Team directory is empty" description="No team records are loaded from the current profile access. Member management will use the authorized role-management workflow; no sample users are shown." /></div>}
      {section.kind === "submissions" && <div className="space-y-4"><div className="flex flex-wrap gap-2">{["All submissions", "Pending review", "Approved", "Needs changes"].map((tab) => <button type="button" key={tab} onClick={() => setActiveTab(tab)} className={`rounded-full border px-3 py-1.5 text-[11px] ${activeTab === tab ? "border-[var(--brand-strong)] bg-[var(--brand)]/25 font-semibold" : "border-[var(--border)] text-[var(--muted-foreground)] hover:bg-[var(--muted)]"}`}>{tab}</button>)}</div><EmptyState icon={Inbox} title="No submissions yet" description="Developer and tester submissions will appear here when the submission workflow is connected. Review controls will be available alongside real records." />{role === "administrator" && <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--card)] p-4"><div><p className="text-xs font-semibold">Submission review actions</p><p className="mt-1 text-[10px] text-[var(--muted-foreground)]">Choose a real submission to review when submission records are connected.</p></div><div className="flex gap-2"><button type="button" disabled className="h-9 rounded-lg border border-[var(--border)] px-3 text-xs font-medium opacity-50">Request changes</button><button type="button" disabled className="h-9 rounded-lg bg-[var(--brand)] px-3 text-xs font-semibold text-[#172314] opacity-50">Approve work</button></div></div>}</div>}
      {section.kind === "files" && <EmptyState icon={Files} title={search ? "No matching files" : "No project files loaded"} description="The file browser is prepared for project storage. File upload, download, and access checks will be connected in Module 10." action={<button type="button" disabled className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--border)] px-3 text-xs font-medium opacity-50" title="Storage integration is planned for Module 10"><Download size={14} />Download unavailable</button>} />}
      {section.kind === "progress" && <div className="grid gap-4 xl:grid-cols-[1.2fr_.8fr]"><div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5"><h3 className="text-sm font-semibold">Team delivery</h3><p className="mt-1 text-xs text-[var(--muted-foreground)]">Progress will be calculated from real assigned and completed work.</p><div className="mt-5"><EmptyState icon={Activity} title="Progress data is not connected" description="Connect project and task records to see team progress here." /></div></div><div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5"><h3 className="text-sm font-semibold">Recent activity</h3><p className="mt-1 text-xs text-[var(--muted-foreground)]">No activity feed is connected yet.</p><div className="mt-5"><EmptyState icon={Clock3} title="No recent updates" description="Real changes will appear when activity tracking is available." /></div></div></div>}
      {section.kind === "github" && <div className="grid gap-4 xl:grid-cols-[.85fr_1.15fr]"><article className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5"><div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-[var(--muted)]"><GitBranch size={21} /></span><div><h3 className="text-sm font-semibold">GitHub connection</h3><p className="mt-1 text-xs text-[var(--muted-foreground)]">Not connected</p></div></div><p className="mt-5 text-xs leading-5 text-[var(--muted-foreground)]">Repository access will be added in Module 14. This page does not connect or send data to GitHub.</p><button disabled className="mt-5 h-9 rounded-lg border border-[var(--border)] px-3 text-xs font-medium opacity-50">Connect repository</button></article><EmptyState icon={GitBranch} title="Repository details are unavailable" description="Repository, branch, and commit information will appear here after the GitHub integration is built." /></div>}
      {section.kind === "notifications" && <EmptyState icon={Bell} title="You’re all caught up" description="There are no notification records. Realtime and persistent notifications are planned for Module 13." />}
      {section.kind === "settings" && <SettingsPanel fullName={fullName} email={email} role={role} />}
      {section.kind === "code" && <CodeViewer />}
      {section.kind === "editor" && <CodeEditor />}
      {section.kind === "testing" && <TestingPanel role={role} />}
      {section.kind === "bugs" && <BugPanel search={search} createButton={createButton} />}
      {section.kind === "ai" && <AiPanel />}
      {section.kind === "diff" && <DiffPanel />}
      {section.kind === "execution" && <ExecutionPanel />}
    </>}
    {formKind && <WorkspaceForm kind={formKind} onClose={() => setFormKind(null)} />}
  </div>;
}

function SettingsPanel({ fullName, email, role }: { fullName: string | null; email: string | null; role: AppRole }) {
  const [emailUpdates, setEmailUpdates] = useState(false);
  return <div className="grid gap-4 xl:grid-cols-[1.2fr_.8fr]"><section className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5"><h3 className="text-sm font-semibold">Profile information</h3><p className="mt-1 text-xs text-[var(--muted-foreground)]">Values from your authenticated account</p><dl className="mt-5 divide-y divide-[var(--border)]"><ProfileRow label="Full name" value={fullName || "Not provided"} /><ProfileRow label="Email address" value={email || "Unavailable"} /><ProfileRow label="Role" value={roleLabels[role]} /><ProfileRow label="Password" value="Managed by Supabase Auth" /></dl><Link href="/forgot-password" className="mt-4 inline-flex h-9 items-center rounded-lg border border-[var(--border)] px-3 text-xs font-medium hover:bg-[var(--muted)]">Reset password</Link><p className="mt-4 rounded-lg bg-[var(--muted)] p-3 text-[11px] leading-5 text-[var(--muted-foreground)]">Profile editing is not connected to a save action yet. Password changes use the existing Supabase recovery flow.</p></section><section className="space-y-4"><div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5"><div className="flex items-center gap-2"><Settings2 size={16} className="text-[var(--brand-strong)]" /><h3 className="text-sm font-semibold">Appearance</h3></div><p className="mt-1 text-xs text-[var(--muted-foreground)]">Theme preference is saved in this browser.</p><div className="mt-4 flex items-center justify-between rounded-lg bg-[var(--muted)] p-3"><span className="text-xs font-medium">Light / dark theme</span><ThemeToggle /></div></div><div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5"><h3 className="text-sm font-semibold">Notification preferences</h3><p className="mt-1 text-xs text-[var(--muted-foreground)]">This preference is local to this page until notification settings are connected.</p><label className="mt-4 flex items-center justify-between gap-3 rounded-lg bg-[var(--muted)] p-3 text-xs"><span>Email activity updates</span><input type="checkbox" checked={emailUpdates} onChange={(event) => setEmailUpdates(event.target.checked)} className="size-4 accent-[var(--brand-strong)]" /></label></div></section></div>;
}

function ProfileRow({ label, value }: { label: string; value: string }) {
  return <div className="flex flex-wrap justify-between gap-2 py-3 text-xs"><dt className="text-[var(--muted-foreground)]">{label}</dt><dd className="font-medium">{value}</dd></div>;
}

function CodeViewer() {
  const [language, setLanguage] = useState("typescript");
  return <section className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card)]"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] px-4 py-3"><div className="flex items-center gap-2 text-xs font-medium"><FileCode2 size={16} className="text-[var(--brand-strong)]" /> Project source</div><select value={language} onChange={(event) => setLanguage(event.target.value)} aria-label="Code language" className="h-8 rounded-md border border-[var(--border)] bg-[var(--background)] px-2 text-xs"><option value="typescript">TypeScript</option><option value="javascript">JavaScript</option><option value="python">Python</option><option value="json">JSON</option></select></div><div className="flex min-h-[340px]"><aside className="hidden w-52 shrink-0 border-r border-[var(--border)] p-3 sm:block"><p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Files</p><p className="mt-2 rounded-md bg-[var(--muted)] px-2 py-2 text-[11px] text-[var(--muted-foreground)]">No project files loaded</p></aside><div className="flex flex-1 flex-col items-center justify-center p-6 text-center"><Code2 size={23} className="text-[var(--muted-foreground)]" /><p className="mt-3 text-sm font-medium">Choose a project file to view</p><p className="mt-1 max-w-sm text-xs leading-5 text-[var(--muted-foreground)]">The {language} viewer is ready. Project file access will arrive with Module 10.</p></div></div></section>;
}

function useEditorTheme() {
  const subscribe = (onChange: () => void) => {
    const observer = new MutationObserver(onChange);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  };
  const getSnapshot = () => document.documentElement.classList.contains("dark") ? "vs-dark" : "light";
  const getServerSnapshot = () => "light";
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

function CodeEditor() {
  const [language, setLanguage] = useState("typescript");
  const theme = useEditorTheme();
  return <section className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card)]"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] px-4 py-3"><div><h3 className="text-sm font-semibold">Monaco editor</h3><p className="mt-1 text-[10px] text-[var(--muted-foreground)]">No project file loaded · changes are not saved</p></div><select value={language} onChange={(event) => setLanguage(event.target.value)} aria-label="Editor language" className="h-8 rounded-md border border-[var(--border)] bg-[var(--background)] px-2 text-xs"><option value="typescript">TypeScript</option><option value="javascript">JavaScript</option><option value="python">Python</option><option value="json">JSON</option></select></div><div className="flex items-center border-b border-[var(--border)] bg-[var(--muted)]/50"><button type="button" aria-current="page" className="flex h-9 items-center gap-2 border-r border-[var(--border)] border-b-2 border-b-[var(--brand-strong)] bg-[var(--card)] px-3 text-[11px] font-medium"><FileCode2 size={13} /> Untitled</button><button type="button" disabled aria-label="Open another file tab" title="Open a project file after storage is connected" className="grid size-9 place-items-center text-[var(--muted-foreground)] opacity-50"><Plus size={14} /></button><span className="ml-auto pr-3 text-[10px] text-[var(--muted-foreground)]">{language}</span></div><MonacoEditor height="390px" language={language} theme={theme} value="" options={{ readOnly: true, minimap: { enabled: false }, fontSize: 13, wordWrap: "on", lineNumbersMinChars: 3, scrollBeyondLastLine: false, padding: { top: 14 } }} /><div className="flex items-center gap-2 border-t border-[var(--border)] px-4 py-2 text-[10px] text-[var(--muted-foreground)]"><LockKeyhole size={13} /> Editor integration surface only. No file is read or written.</div></section>;
}

function TestingPanel({ role }: { role: AppRole }) {
  const [suite, setSuite] = useState("Playwright");
  const [activeTab, setActiveTab] = useState("Results");
  return <div className="space-y-4"><section className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div><h3 className="text-sm font-semibold">Testing workspace</h3><p className="mt-1 text-xs text-[var(--muted-foreground)]">{role === "tester" ? "Prepare test runs and review outcomes." : "Testing and debugging interface."}</p></div><div className="flex gap-2">{["Playwright", "Vitest"].map((name) => <button type="button" key={name} onClick={() => setSuite(name)} className={`rounded-lg px-3 py-2 text-xs font-medium ${suite === name ? "bg-[var(--brand)]/30" : "border border-[var(--border)] hover:bg-[var(--muted)]"}`}>{name}</button>)}</div></div><div className="mt-5 flex flex-wrap items-center gap-2"><button type="button" disabled title="Test execution integration is planned for Module 12" className="inline-flex h-9 items-center gap-2 rounded-lg bg-[var(--brand)] px-3 text-xs font-semibold text-[#172314] opacity-50"><FlaskConical size={14} />Run {suite} tests</button><span className="inline-flex items-center gap-2 rounded-full bg-[var(--muted)] px-2.5 py-1 text-[10px] text-[var(--muted-foreground)]"><span className="size-1.5 rounded-full bg-amber-500" />Runner not connected</span></div><div className="mt-5 flex border-b border-[var(--border)]">{["Results", "Output", "Errors"].map((tab) => <button type="button" key={tab} onClick={() => setActiveTab(tab)} className={`border-b-2 px-3 py-2 text-xs ${activeTab === tab ? "border-[var(--brand-strong)] font-semibold" : "border-transparent text-[var(--muted-foreground)]"}`}>{tab}</button>)}</div><div className="mt-4 rounded-lg bg-[#111613] px-4 py-5 font-mono text-xs text-white/65"><p className="text-white/40">{suite} · {activeTab.toLowerCase()}</p><p className="mt-3">No {activeTab.toLowerCase()} available. A test runner has not been connected.</p></div></section></div>;
}

function BugPanel({ search, createButton }: { search: string; createButton: (kind: "project" | "task" | "bug" | "submission", label: string) => React.ReactNode }) {
  return <section className="grid gap-4 xl:grid-cols-[1fr_.8fr]"><div><EmptyState icon={Bug} title={search ? "No matching bug reports" : "No bug reports yet"} description="Bug reports will be listed here after the reporting workflow is connected." action={createButton("bug", "Prepare a bug report")} /></div><article className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5"><div className="flex items-center gap-2"><AlertTriangle size={16} className="text-amber-500" /><h3 className="text-sm font-semibold">Report checklist</h3></div><ul className="mt-4 space-y-3 text-xs text-[var(--muted-foreground)]"><Checklist>Describe what happened</Checklist><Checklist>Include clear reproduction steps</Checklist><Checklist>Compare expected and actual results</Checklist><Checklist>Select severity and priority</Checklist></ul><p className="mt-4 rounded-lg bg-[var(--muted)] p-3 text-[10px] leading-5">The form validates in your browser. It will not submit or save until bug data access is connected.</p></article></section>;
}

function Checklist({ children }: { children: React.ReactNode }) {
  return <li className="flex items-center gap-2"><Check size={14} className="text-[var(--brand-strong)]" />{children}</li>;
}

function AiPanel() {
  return <div className="grid min-h-[540px] overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card)] lg:grid-cols-[1fr_280px]"><section className="flex flex-col border-b border-[var(--border)] lg:border-b-0 lg:border-r"><div className="flex items-center gap-3 border-b border-[var(--border)] p-4"><span className="grid size-9 place-items-center rounded-lg bg-[var(--brand)]/30 text-[var(--brand-strong)]"><Sparkles size={18} /></span><div><h3 className="text-sm font-semibold">AI development workspace</h3><p className="mt-1 text-[10px] text-[var(--muted-foreground)]">Agent not connected</p></div></div><div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center"><MessageSquare size={24} className="text-[var(--muted-foreground)]" /><h4 className="mt-3 text-sm font-semibold">Ready for project context</h4><p className="mt-1 max-w-sm text-xs leading-5 text-[var(--muted-foreground)]">The chat and instruction interface is prepared. No AI replies are generated in this module.</p></div><form className="border-t border-[var(--border)] p-3" onSubmit={(event) => event.preventDefault()}><label className="sr-only" htmlFor="agent-prompt">AI instruction</label><div className="flex gap-2"><input id="agent-prompt" disabled placeholder="AI agent integration is planned for Module 11" className="h-10 min-w-0 flex-1 rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 text-xs opacity-60" /><button type="submit" disabled title="AI agent is not connected" className="grid size-10 place-items-center rounded-lg bg-[var(--brand)] text-[#172314] opacity-50"><Send size={15} /></button></div></form></section><aside className="p-4"><h3 className="text-xs font-semibold">Project context</h3><div className="mt-3 rounded-lg bg-[var(--muted)] p-3"><p className="text-[11px] font-medium">No project selected</p><p className="mt-1 text-[10px] leading-4 text-[var(--muted-foreground)]">Connect a project before preparing agent context.</p></div><h3 className="mt-5 text-xs font-semibold">Conversation history</h3><p className="mt-2 text-[10px] leading-4 text-[var(--muted-foreground)]">No conversations are stored.</p><div className="mt-5 rounded-lg border border-[var(--border)] p-3"><p className="text-[10px] font-semibold">Integration status</p><p className="mt-1 text-[10px] text-[var(--muted-foreground)]">Waiting for Module 11.</p></div></aside></div>;
}

function DiffPanel() {
  const [view, setView] = useState("Side by side");
  return <section className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card)]"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] px-4 py-3"><div><h3 className="text-sm font-semibold">Code review</h3><p className="mt-1 text-[10px] text-[var(--muted-foreground)]">No repository changes loaded</p></div><select value={view} onChange={(event) => setView(event.target.value)} className="h-8 rounded-md border border-[var(--border)] bg-[var(--background)] px-2 text-xs" aria-label="Diff layout"><option>Side by side</option><option>Unified</option></select></div><div className="grid min-h-80 place-items-center p-5"><EmptyState icon={FileCode2} title="Nothing to compare" description={`The ${view.toLowerCase()} diff viewer is ready. Connect a repository and select changed files to review a real diff.`} /></div><div className="flex items-center justify-between border-t border-[var(--border)] px-4 py-3"><span className="text-[10px] text-[var(--muted-foreground)]">No added or removed lines</span><button type="button" disabled className="h-8 rounded-lg border border-[var(--border)] px-3 text-[10px] font-medium opacity-50">Submit for review</button></div></section>;
}

function ExecutionPanel() {
  const [tab, setTab] = useState("Console");
  return <div className="space-y-4"><section className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-lg bg-[var(--muted)]"><Terminal size={17} /></span><div><h3 className="text-sm font-semibold">Execution environment</h3><p className="mt-1 text-[10px] text-[var(--muted-foreground)]">Environment not started</p></div></div><button type="button" disabled title="E2B execution will be connected in a later module" className="h-9 rounded-lg bg-[var(--brand)] px-3 text-xs font-semibold text-[#172314] opacity-50">Start environment</button></div><div className="mt-5 flex gap-1 border-b border-[var(--border)]">{["Console", "Output", "Errors"].map((item) => <button key={item} type="button" onClick={() => setTab(item)} className={`border-b-2 px-3 py-2 text-xs ${tab === item ? "border-[var(--brand-strong)] font-semibold" : "border-transparent text-[var(--muted-foreground)]"}`}>{item}</button>)}</div><div className="mt-4 min-h-64 rounded-lg bg-[#111613] p-4 font-mono text-xs text-white/60"><p className="text-white/35">{tab.toLowerCase()} · no execution session</p><p className="mt-4">Execution is not connected. No code has been run.</p></div><p className="mt-3 flex items-center gap-2 text-[10px] text-[var(--muted-foreground)]"><ShieldCheck size={13} /> User code will not run on the Next.js server.</p></section></div>;
}

export function DashboardContent({ section, role, fullName, email }: { section: DashboardSection; role: AppRole; fullName: string | null; email: string | null }) {
  if (section.kind === "overview") return <Overview role={role} />;
  return <WorkspacePage section={section} role={role} fullName={fullName} email={email} />;
}



