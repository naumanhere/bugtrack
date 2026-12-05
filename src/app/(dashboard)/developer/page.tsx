import { requireRole } from "@/lib/auth/server";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export default async function DeveloperDashboardPage() {
  const profile = await requireRole("developer");
  return <DashboardShell role="developer" fullName={profile.full_name} email={profile.user.email} />;
}
