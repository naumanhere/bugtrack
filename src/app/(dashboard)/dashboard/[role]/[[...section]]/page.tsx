import { notFound } from "next/navigation";
import { DashboardAppShell } from "@/components/dashboard/dashboard-app-shell";
import { DashboardContent } from "@/components/dashboard/dashboard-content";
import { requireRole } from "@/lib/auth/server";
import { roleSchema } from "@/lib/auth/roles";
import { getDashboardSection } from "@/lib/dashboard/navigation";

export default async function RoleDashboardPage({
  params,
}: {
  params: Promise<{ role: string; section?: string[] }>;
}) {
  const { role: rawRole, section: segments = [] } = await params;
  const parsedRole = roleSchema.safeParse(rawRole);
  if (!parsedRole.success || segments.length > 1) notFound();

  const profile = await requireRole(parsedRole.data);
  const page = getDashboardSection(parsedRole.data, segments[0] ?? "");
  if (!page) notFound();

  return (
    <DashboardAppShell
      role={parsedRole.data}
      fullName={profile.full_name}
      email={profile.user.email}
    >
      <DashboardContent
        key={page.slug || "overview"}
        section={page}
        role={parsedRole.data}
        fullName={profile.full_name}
        email={profile.user.email}
      />
    </DashboardAppShell>
  );
}
