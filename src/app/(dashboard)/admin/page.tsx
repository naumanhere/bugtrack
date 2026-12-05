import { requireRole } from "@/lib/auth/server";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export default async function AdminDashboardPage() {
  const profile = await requireRole("administrator");
  return <DashboardShell role="administrator" fullName={profile.full_name} email={profile.user.email} />;
}
