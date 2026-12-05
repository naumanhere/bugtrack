import { requireRole } from "@/lib/auth/server";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export default async function TesterDashboardPage() {
  const profile = await requireRole("tester");
  return <DashboardShell role="tester" fullName={profile.full_name} email={profile.user.email} />;
}
