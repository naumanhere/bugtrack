import { redirect } from "next/navigation";
import { roleHome, roleSchema, type AppRole } from "./roles";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getCurrentUser() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims?.sub) return null;
  return { id: data.claims.sub, email: typeof data.claims.email === "string" ? data.claims.email : null };
}

export async function getCurrentProfile() {
  const user = await getCurrentUser();
  if (!user) return null;
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, avatar_url, role, requested_role, approval_status")
    .eq("id", user.id)
    .maybeSingle();
  if (error) throw new Error("Could not load the signed-in account profile.");
  if (!data) return null;
  const role = roleSchema.safeParse(data.role);
  return { ...data, role: role.success ? role.data : null, user };
}

export async function requireAuth() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireRole(requiredRole: AppRole) {
  const profile = await getCurrentProfile();
  if (!profile) {
    if (await getCurrentUser()) redirect("/account-pending");
    redirect("/login");
  }
  if (!profile.role || profile.approval_status !== "approved") redirect("/account-pending");
  if (profile.role !== requiredRole) redirect(roleHome[profile.role]);
  return profile;
}
