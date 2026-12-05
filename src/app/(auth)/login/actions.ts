"use server";

import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { roleHome, roleSchema } from "@/lib/auth/roles";

const credentialsSchema = z.object({ email: z.email(), password: z.string().min(1) });

export async function signIn(email: string, password: string) {
  const parsed = credentialsSchema.safeParse({ email, password });
  if (!parsed.success) return { error: "Enter a valid email address and password." };

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    return { error: error.code === "email_not_confirmed"
      ? "Verify your email address before signing in. Check your inbox for the confirmation link."
      : "Sign in failed. Check your email and password and try again." };
  }

  const { data: claims, error: claimsError } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (claimsError || typeof userId !== "string") {
    await supabase.auth.signOut();
    return { error: "We could not verify your session. Please sign in again." };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role, approval_status")
    .eq("id", userId)
    .maybeSingle();
  if (profileError) {
    await supabase.auth.signOut();
    return { error: "We could not load your account access. Please try again shortly." };
  }

  const role = roleSchema.safeParse(profile?.role);
  return { destination: role.success && profile?.approval_status === "approved" ? roleHome[role.data] : "/account-pending" };
}
