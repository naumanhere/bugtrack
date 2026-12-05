import Link from "next/link";
import { Bug, LogOut } from "lucide-react";
import { logout } from "@/app/(auth)/logout/action";
import type { AppRole } from "@/lib/auth/roles";

const roleLabels: Record<AppRole, string> = {
  administrator: "Administrator",
  tester: "Tester",
  developer: "Developer",
};

export function DashboardShell({
  role,
  fullName,
  email,
}: {
  role: AppRole;
  fullName: string | null;
  email: string | null;
}) {
  return <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
    <header className="flex min-h-16 items-center justify-between border-b border-[var(--border)] px-5 sm:px-8">
      <Link href="/" className="inline-flex items-center gap-2 font-semibold"><span className="grid size-9 place-items-center rounded-xl bg-[var(--brand)] text-[#15200e]"><Bug size={19}/></span>BugTrack AI</Link>
      <form action={logout}><button className="inline-flex h-10 items-center gap-2 rounded-lg border border-[var(--border)] px-3 text-sm font-medium hover:bg-[var(--muted)]"><LogOut size={16}/>Log out</button></form>
    </header>
    <div className="mx-auto grid max-w-7xl gap-8 px-5 py-8 sm:px-8 md:grid-cols-[220px_1fr]">
      <aside className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4"><p className="text-xs font-semibold uppercase tracking-widest text-[var(--muted-foreground)]">Workspace</p><p className="mt-3 rounded-lg bg-[var(--muted)] px-3 py-2 text-sm font-medium">{roleLabels[role]}</p></aside>
      <main className="min-h-[360px] rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 sm:p-8"><p className="text-sm text-[var(--muted-foreground)]">{roleLabels[role]} workspace</p><h1 className="mt-2 text-3xl font-semibold">Welcome, {fullName || email || "there"}</h1><p className="mt-4 text-sm leading-6 text-[var(--muted-foreground)]">Your account role is <span className="font-semibold text-[var(--foreground)]">{roleLabels[role]}</span>.</p><div className="mt-8 rounded-lg border border-[var(--border)] bg-[var(--muted)] p-4 text-sm">Dashboard modules will be added in a later module.</div></main>
    </div>
  </div>;
}
