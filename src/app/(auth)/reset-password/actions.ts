"use server";

import { cookies } from "next/headers";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { RECOVERY_COOKIE } from "@/lib/auth/recovery";

const passwordSchema = z.string().min(12, "Use at least 12 characters.");

export async function updatePassword(password: string) {
  const parsed = passwordSchema.safeParse(password);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Choose a stronger password." };
  const cookieStore = await cookies();
  if (!cookieStore.get(RECOVERY_COOKIE)?.value) return { error: "This password link is invalid or has expired. Request a new one." };
  const supabase = await createSupabaseServerClient();
  const { data, error: claimsError } = await supabase.auth.getClaims();
  if (claimsError || !data?.claims?.sub) return { error: "This password link is invalid or has expired. Request a new one." };
  const { error } = await supabase.auth.updateUser({ password: parsed.data });
  if (error) return { error: "We could not update your password. Request a new link and try again." };
  cookieStore.delete(RECOVERY_COOKIE);
  await supabase.auth.signOut({ scope: "local" });
  return { success: true };
}
