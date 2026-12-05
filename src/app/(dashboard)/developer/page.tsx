import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth/server";
import { roleHome } from "@/lib/auth/roles";

export default async function DeveloperDashboardPage() {
  await requireRole("developer");
  redirect(roleHome.developer);
}
