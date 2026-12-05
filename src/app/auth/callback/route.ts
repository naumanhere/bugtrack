import { createServerClient } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";
import type { Database } from "@/lib/supabase/database.types";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { RECOVERY_COOKIE } from "@/lib/auth/recovery";
import { roleHome, roleSchema } from "@/lib/auth/roles";


export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const tokenHash = requestUrl.searchParams.get("token_hash");
  const type = requestUrl.searchParams.get("type");
  const responseFor = (path: string) => NextResponse.redirect(new URL(path, requestUrl.origin));
  let response = NextResponse.redirect(new URL("/account-pending", requestUrl.origin));
  const finish = (path: string) => {
    response.headers.set("Location", new URL(path, requestUrl.origin).toString());
    return response;
  };
  if (!code && !(tokenHash && type === "recovery")) return responseFor("/login?error=callback");

  try {
    const { url, key } = getSupabaseConfig();
    const supabase = createServerClient<Database>(url, key, {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.redirect(new URL("/account-pending", requestUrl.origin));
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    });
    const { error } = code
      ? await supabase.auth.exchangeCodeForSession(code)
      : await supabase.auth.verifyOtp({ token_hash: tokenHash!, type: "recovery" });
    if (error) return responseFor("/login?error=callback");

    if (type === "recovery") {
      response = finish("/reset-password");
      response.cookies.set(RECOVERY_COOKIE, type, {
        httpOnly: true,
        secure: requestUrl.protocol === "https:",
        sameSite: "lax",
        path: "/",
        maxAge: 15 * 60,
      });
      return response;
    }

    const { data } = await supabase.auth.getClaims();
    if (!data?.claims?.sub) return responseFor("/login?error=callback");
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role, approval_status")
      .eq("id", data.claims.sub)
      .maybeSingle();
    if (profileError) return responseFor("/login?error=callback");
    const role = roleSchema.safeParse(profile?.role);
    return finish(role.success && profile?.approval_status === "approved" ? roleHome[role.data] : "/account-pending");
  } catch {
    return responseFor("/login?error=callback");
  }
}
