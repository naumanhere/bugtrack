import { cookies } from "next/headers";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const RECOVERY_COOKIE = "bugtrack-recovery";

export async function hasRecoverySession() {
  try {
    const cookieStore = await cookies();
    if (!cookieStore.get(RECOVERY_COOKIE)?.value) return false;
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.getClaims();
    return !error && Boolean(data?.claims?.sub);
  } catch {
    return false;
  }
}
