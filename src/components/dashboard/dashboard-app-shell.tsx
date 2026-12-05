"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";
import {
  Bell, Bug, CheckSquare, ChevronDown, Code2, FileCode2, Files, FlaskConical,
  Folder, GitBranch, Inbox, LayoutDashboard, LogOut, Menu, MessageSquare, PanelLeftClose,
  PanelLeftOpen, Search, Settings, Sparkles, Terminal, UserCheck, Users, X,
} from "lucide-react";
import { logout } from "@/app/(auth)/logout/action";
import { roleHome, type AppRole } from "@/lib/auth/roles";
import { dashboardSections } from "@/lib/dashboard/navigation";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/theme-toggle";

const roleLabels: Record<AppRole, string> = {
  administrator: "Administrator",
  tester: "Tester",
  developer: "Developer",
};

const icons = {
  layout: LayoutDashboard,
  folder: Folder,
  checkSquare: CheckSquare,
  userCheck: UserCheck,
  inbox: Inbox,
  files: Files,
  chart: LayoutDashboard,
  users: Users,
  flask: FlaskConical,
  code: Code2,
  github: GitBranch,
  bell: Bell,
  settings: Settings,
  clipboard: CheckSquare,
  bug: Bug,
  editor: FileCode2,
  sparkles: Sparkles,
  message: MessageSquare,
  git: Code2,
  diff: FileCode2,
  terminal: Terminal,
} as const;

export function DashboardAppShell({
  role,
  fullName,
  email,
  children,
}: {
  role: AppRole;
  fullName: string | null;
  email: string | null;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [navSearch, setNavSearch] = useState("");
  const sections = dashboardSections[role];
  const home = roleHome[role];
  const current = sections.find((item) => item.slug
    ? pathname === `${home}/${item.slug}`
    : pathname === home) ?? sections[0];
  const filteredSections = useMemo(() => {
    const query = navSearch.trim().toLowerCase();
    return query ? sections.filter((item) => item.label.toLowerCase().includes(query)) : sections;
  }, [navSearch, sections]);
  const initials = (fullName || email || "B")
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  function navHref(slug: string) {
    return slug ? `${home}/${slug}` : home;
  }

  function sidebar(compact = false) {
    let lastGroup = "";
    return (
      <>
        <div className="flex h-[68px] items-center gap-3 border-b border-[var(--border)] px-4">
          <Link href={home} onClick={() => setMobileOpen(false)} className="grid size-9 shrink-0 place-items-center rounded-xl bg-[var(--brand)] text-[#172314]" aria-label="BugTrack dashboard home">
            <Bug size={19} />
          </Link>
          {!compact && <Link href={home} onClick={() => setMobileOpen(false)} className="font-semibold tracking-tight">BugTrack<span className="text-[var(--brand-strong)]"> AI</span></Link>}
        </div>
        {!compact && <div className="px-3 pt-4">
          <label className="flex h-9 items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--background)] px-2.5 text-[var(--muted-foreground)]">
            <Search size={15} />
            <input value={navSearch} onChange={(event) => setNavSearch(event.target.value)} placeholder="Find a page" className="min-w-0 flex-1 bg-transparent text-xs text-[var(--foreground)] outline-none placeholder:text-[var(--muted-foreground)]" />
            {navSearch && <button type="button" onClick={() => setNavSearch("")} aria-label="Clear page search"><X size={13} /></button>}
          </label>
        </div>}
        <nav aria-label={`${roleLabels[role]} navigation`} className="flex-1 overflow-y-auto px-3 py-4">
          {filteredSections.map((item) => {
            const Icon = icons[item.icon as keyof typeof icons] ?? LayoutDashboard;
            const active = current.slug === item.slug;
            const showGroup = !compact && item.group !== lastGroup;
            lastGroup = item.group;
            return (
              <div key={item.slug || "overview"}>
                {showGroup && <p className={cn("px-2 pb-2 pt-4 text-[10px] font-semibold uppercase tracking-[.16em] text-[var(--muted-foreground)]", item.group === "Workspace" && "pt-1")}>{item.group}</p>}
                <Link
                  href={navHref(item.slug)}
                  onClick={() => setMobileOpen(false)}
                  title={compact ? item.label : undefined}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "mb-1 flex h-10 items-center gap-3 rounded-lg px-2.5 text-[13px] font-medium transition-colors",
                    active ? "bg-[var(--brand)]/35 text-[var(--foreground)]" : "text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]",
                    compact && "justify-center px-0",
                  )}
                >
                  <Icon size={17} strokeWidth={1.8} />
                  {!compact && <span className="truncate">{item.label}</span>}
                  {active && !compact && <span className="ml-auto size-1.5 rounded-full bg-[var(--brand-strong)]" />}
                </Link>
              </div>
            );
          })}
          {!filteredSections.length && <p className="px-2 py-6 text-xs text-[var(--muted-foreground)]">No pages match that search.</p>}
        </nav>
        <div className="border-t border-[var(--border)] p-3">
          <div className={cn("flex items-center gap-3 rounded-lg bg-[var(--muted)] p-2.5", compact && "justify-center px-1")}>
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[var(--card)] text-xs font-semibold text-[var(--brand-strong)]">{initials}</span>
            {!compact && <div className="min-w-0"><p className="truncate text-xs font-medium">{fullName || "BugTrack member"}</p><p className="truncate text-[10px] text-[var(--muted-foreground)]">{roleLabels[role]}</p></div>}
          </div>
        </div>
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <aside className={cn("fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-[var(--border)] bg-[var(--card)] transition-[width] duration-200 lg:flex", collapsed ? "w-[76px]" : "w-[248px]")}>{sidebar(collapsed)}</aside>
      {mobileOpen && <div className="fixed inset-0 z-50 lg:hidden">
        <button type="button" aria-label="Close navigation" onClick={() => setMobileOpen(false)} className="absolute inset-0 bg-black/40" />
        <aside className="relative flex h-full w-[min(290px,85vw)] flex-col border-r border-[var(--border)] bg-[var(--card)] shadow-2xl">
          <button type="button" aria-label="Close menu" onClick={() => setMobileOpen(false)} className="absolute right-3 top-4 z-10 grid size-9 place-items-center rounded-lg hover:bg-[var(--muted)]"><X size={18} /></button>
          {sidebar()}
        </aside>
      </div>}

      <div className={cn("min-h-screen transition-[padding] duration-200", collapsed ? "lg:pl-[76px]" : "lg:pl-[248px]")}>
        <header className="sticky top-0 z-20 flex h-[68px] items-center gap-3 border-b border-[var(--border)] bg-[var(--card)]/95 px-4 backdrop-blur sm:px-6">
          <button type="button" onClick={() => setMobileOpen(true)} className="grid size-9 place-items-center rounded-lg hover:bg-[var(--muted)] lg:hidden" aria-label="Open navigation"><Menu size={19} /></button>
          <button type="button" onClick={() => setCollapsed(!collapsed)} className="hidden size-9 place-items-center rounded-lg text-[var(--muted-foreground)] hover:bg-[var(--muted)] lg:grid" aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} title={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
            {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
          </button>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-[11px] text-[var(--muted-foreground)]"><span className="hidden sm:inline">{roleLabels[role]} workspace</span><span className="hidden sm:inline">/</span><span className="truncate text-[var(--foreground)]">{current.label}</span></div>
            <h1 className="truncate text-sm font-semibold sm:text-base">{current.label}</h1>
          </div>
          <div className="relative hidden w-52 items-center md:flex xl:w-64">
            <Search size={15} className="absolute left-3 text-[var(--muted-foreground)]" />
            <input value={navSearch} onChange={(event) => setNavSearch(event.target.value)} placeholder="Search dashboard pages" aria-label="Search dashboard pages" className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--background)] pl-9 pr-3 text-xs outline-none focus:border-[var(--brand-strong)]" />
          </div>
          <div className="relative">
            <button type="button" onClick={() => { setNotificationsOpen(!notificationsOpen); setProfileOpen(false); }} aria-label="Open notifications" aria-expanded={notificationsOpen} className="relative grid size-9 place-items-center rounded-lg text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]"><Bell size={18} /></button>
            {notificationsOpen && <div className="absolute right-0 top-11 z-40 w-[min(320px,calc(100vw-32px))] rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-xl">
              <div className="flex items-center justify-between"><h2 className="text-sm font-semibold">Notifications</h2><button type="button" disabled className="text-[10px] text-[var(--muted-foreground)] disabled:opacity-50">Mark all read</button></div>
              <div className="mt-4 rounded-lg bg-[var(--muted)] px-4 py-6 text-center"><Bell size={18} className="mx-auto text-[var(--muted-foreground)]" /><p className="mt-2 text-xs font-medium">You’re all caught up</p><p className="mt-1 text-[10px] text-[var(--muted-foreground)]">Notifications will connect in Module 13.</p></div>
            </div>}
          </div>
          <ThemeToggle />
          <div className="relative">
            <button type="button" onClick={() => { setProfileOpen(!profileOpen); setNotificationsOpen(false); }} aria-label="Open profile menu" aria-expanded={profileOpen} className="flex h-10 items-center gap-2 rounded-lg px-1.5 hover:bg-[var(--muted)]">
              <span className="grid size-8 place-items-center rounded-full bg-[var(--brand)] text-xs font-semibold text-[#172314]">{initials}</span>
              <span className="hidden max-w-32 text-left sm:block"><span className="block truncate text-xs font-medium">{fullName || "Account"}</span><span className="block text-[10px] text-[var(--muted-foreground)]">{roleLabels[role]}</span></span>
              <ChevronDown size={14} className="hidden text-[var(--muted-foreground)] sm:block" />
            </button>
            {profileOpen && <div className="absolute right-0 top-12 z-40 w-64 rounded-xl border border-[var(--border)] bg-[var(--card)] p-2 shadow-xl">
              <div className="border-b border-[var(--border)] px-3 py-2"><p className="truncate text-sm font-medium">{fullName || "BugTrack member"}</p><p className="mt-0.5 truncate text-xs text-[var(--muted-foreground)]">{email || "Email unavailable"}</p><p className="mt-1 text-[10px] font-medium text-[var(--brand-strong)]">{roleLabels[role]}</p></div>
              <Link href={navHref("settings")} onClick={() => setProfileOpen(false)} className="mt-1 flex h-9 items-center gap-2 rounded-lg px-3 text-xs hover:bg-[var(--muted)]"><Settings size={15} /> Profile & settings</Link>
              <form action={logout}><button className="flex h-9 w-full items-center gap-2 rounded-lg px-3 text-left text-xs text-red-600 hover:bg-red-500/10"><LogOut size={15} /> Log out</button></form>
            </div>}
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mb-6 flex flex-wrap items-center gap-2 text-[11px] text-[var(--muted-foreground)]"><Link href={home} className="hover:text-[var(--foreground)]">Workspace</Link><span>/</span><span className="text-[var(--foreground)]">{current.label}</span></div>
          {children}
        </main>
      </div>
    </div>
  );
}
