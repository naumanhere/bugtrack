import { AuthForm } from "@/components/auth/auth-form";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; "password-updated"?: string }> }) {
  const query = await searchParams;
  const initialMessage = query["password-updated"]
    ? "Your password was updated. Sign in with the new password."
    : query.error === "callback"
      ? "That sign-in link is invalid or expired. Request a new link and try again."
      : query.error === "logout"
        ? "We could not end the session cleanly. Please try signing out again."
        : query.error === "auth-unavailable"
          ? "Sign-in is not configured yet. Add the Supabase URL and publishable key to .env.local."
          : "";
  return <AuthForm kind="login" initialMessage={initialMessage} />;
}
