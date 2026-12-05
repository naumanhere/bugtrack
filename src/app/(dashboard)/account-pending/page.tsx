import Link from "next/link";
import { requireAuth, getCurrentProfile } from "@/lib/auth/server";
import { logout } from "@/app/(auth)/logout/action";
import { roleHome } from "@/lib/auth/roles";
import { redirect } from "next/navigation";

export default async function AccountPendingPage() {
  const user = await requireAuth();
  const profile = await getCurrentProfile();
  if (profile?.role && profile.approval_status === "approved") redirect(roleHome[profile.role]);
  const requestedRole = profile?.requested_role?.replace(/^\w/, (letter) => letter.toUpperCase()) ?? "Not selected";
  return <main className="auth-shell flex min-h-screen items-center justify-center px-5 py-12 text-[var(--foreground)]"><section className="w-full max-w-lg rounded-2xl border border-[var(--border)] bg-[var(--card)] p-8"><h1 className="text-2xl font-semibold">Account access pending</h1><p className="mt-3 text-sm leading-6 text-[var(--muted-foreground)]">You’re signed in as {profile?.full_name || user.email || "a BugTrack AI user"}. Your account is awaiting approval before you can enter a workspace.</p><p className="mt-4 text-sm">Status: <span className="font-medium">{profile?.approval_status ?? "Pending"}</span></p><p className="mt-2 text-sm">Requested account type: <span className="font-medium">{requestedRole}</span></p><form action={logout} className="mt-6"><button className="rounded-lg bg-[var(--brand)] px-4 py-2.5 text-sm font-semibold text-[#15200e]">Log out</button></form><Link href="/" className="ml-4 text-sm text-[var(--brand-strong)]">Back to website</Link></section></main>;
}
