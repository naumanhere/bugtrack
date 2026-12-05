import { LogOut } from "lucide-react";
import { requireAuth } from "@/lib/auth/server";
import { logout } from "@/app/(auth)/logout/action";
import { roleSchema } from "@/lib/auth/roles";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const roleLabels = {
  administrator: "Administrator",
  tester: "Tester",
  developer: "Developer",
} as const;

const statusLabels: Record<string, string> = {
  pending: "Pending approval",
  approved: "Approved",
  rejected: "Not approved",
};

export default async function DashboardPage() {
  const user = await requireAuth();
  const supabase = await createSupabaseServerClient();
  const { data: nameProfile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user.id)
    .maybeSingle();
  const { data: approvalProfile } = await supabase
    .from("profiles")
    .select("requested_role, approval_status")
    .eq("id", user.id)
    .maybeSingle();

  const requestedRole = roleSchema.safeParse(approvalProfile?.requested_role);
  const roleLabel = requestedRole.success ? roleLabels[requestedRole.data] : "Not selected";
  const status = approvalProfile?.approval_status;
  const statusLabel = status ? statusLabels[status] ?? status : "Profile setup pending";

  return (
    <main className="auth-shell flex min-h-screen items-center justify-center px-5 py-12 text-[var(--foreground)]">
      <section className="w-full max-w-xl rounded-2xl border border-[var(--border)] bg-[var(--card)] p-8 shadow-xl shadow-black/5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-[var(--brand-strong)]">BugTrack AI</p>
            <h1 className="mt-2 text-2xl font-semibold">Welcome, {nameProfile?.full_name || "there"}!</h1>
          </div>
          <form action={logout}>
            <button className="inline-flex h-10 items-center gap-2 rounded-lg border border-[var(--border)] px-3 text-sm font-medium hover:bg-[var(--muted)]">
              <LogOut size={16} /> Log out
            </button>
          </form>
        </div>

        <dl className="mt-8 grid gap-4 rounded-xl bg-[var(--muted)] p-5 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-[var(--muted-foreground)]">Email</dt>
            <dd className="mt-1 break-all font-medium">{user.email ?? "Unavailable"}</dd>
          </div>
          <div>
            <dt className="text-[var(--muted-foreground)]">Requested account type</dt>
            <dd className="mt-1 font-medium">{roleLabel}</dd>
          </div>
          <div>
            <dt className="text-[var(--muted-foreground)]">Approval status</dt>
            <dd className="mt-1 font-medium">{statusLabel}</dd>
          </div>
        </dl>
        <p className="mt-6 text-sm leading-6 text-[var(--muted-foreground)]">
          This is a temporary account page. Your account can sign in while role approval is pending.
        </p>
      </section>
    </main>
  );
}
