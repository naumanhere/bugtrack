import { redirect } from "next/navigation";
import { getCurrentProfile, getCurrentUser } from "@/lib/auth/server";
import { roleHome } from "@/lib/auth/roles";

export default async function DashboardRedirectPage() {
  const profile = await getCurrentProfile();
  if (!profile) {
    if (await getCurrentUser()) redirect("/account-pending");
    redirect("/login");
  }
  if (!profile.role || profile.approval_status !== "approved") redirect("/account-pending");
  redirect(roleHome[profile.role]);
}
