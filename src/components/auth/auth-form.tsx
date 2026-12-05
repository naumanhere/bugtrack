"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, Bug, ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { ThemeToggle } from "@/components/theme-toggle";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { signIn } from "@/app/(auth)/login/actions";
import { updatePassword } from "@/app/(auth)/reset-password/actions";

type Kind = "login" | "signup" | "forgot" | "reset";
const copy = {
  login: ["Welcome Back", "Sign in to continue to your BugTrack AI workspace."],
  signup: ["Create your account", "Register with your email and request an account type."],
  forgot: ["Forgot Password", "Enter the email address associated with your account. If an account matches, we’ll send reset instructions."],
  reset: ["Reset Password", "Choose a new password for your account."],
} as const;

function GoogleMark() {
  return <svg aria-hidden="true" viewBox="0 0 48 48" className="size-[18px]"><path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.8 6.1-15Z"/><path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.8l-6.6-5.1c-1.8 1.2-4.1 2-6.9 2-5.3 0-9.8-3.6-11.4-8.4H5.8v5.3A20 20 0 0 0 24 44Z"/><path fill="#FBBC05" d="M12.6 27.7a12 12 0 0 1 0-7.4V15H5.8a20 20 0 0 0 0 17.9l6.8-5.2Z"/><path fill="#EA4335" d="M24 11.9c3 0 5.7 1 7.8 3.1l5.8-5.8C34.1 5.9 29.5 4 24 4A20 20 0 0 0 5.8 15l6.8 5.3c1.6-4.8 6.1-8.4 11.4-8.4Z"/></svg>;
}

export function AuthForm({ kind, initialMessage = "", recoveryAllowed = false }: { kind: Kind; initialMessage?: string; recoveryAllowed?: boolean }) {
  const router = useRouter();
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(initialMessage);
  const schema = z.object({ name: z.string().optional(), email: z.string().optional(), password: z.string().optional(), confirm: z.string().optional(), requestedRole: z.enum(["administrator", "tester", "developer"]).optional(), terms: z.boolean().optional() }).superRefine((value, ctx) => {
    if (["login", "signup", "forgot"].includes(kind)) {
      if (!value.email?.trim()) ctx.addIssue({ code: "custom", path: ["email"], message: "Email is required." });
      else if (!z.email().safeParse(value.email).success) ctx.addIssue({ code: "custom", path: ["email"], message: "Enter a valid email address." });
    }
    if (["login", "signup", "reset"].includes(kind)) {
      if (!value.password) ctx.addIssue({ code: "custom", path: ["password"], message: "Password is required." });
      else if (value.password.length < (kind === "reset" ? 12 : 8)) ctx.addIssue({ code: "custom", path: ["password"], message: kind === "reset" ? "Password must be at least 12 characters." : "Password must be at least 8 characters." });
    }
    if (kind === "signup" && !value.name?.trim()) ctx.addIssue({ code: "custom", path: ["name"], message: "Enter your full name." });
    if (kind === "signup" && !value.requestedRole) ctx.addIssue({ code: "custom", path: ["requestedRole"], message: "Choose an account type." });
    if (["signup", "reset"].includes(kind) && value.password !== value.confirm) ctx.addIssue({ code: "custom", path: ["confirm"], message: "Passwords do not match." });
    if (kind === "signup" && !value.terms) ctx.addIssue({ code: "custom", path: ["terms"], message: "Accept the terms to continue." });
  });
  const { register, handleSubmit, formState: { errors } } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });
  const title = copy[kind][0];
  async function submit(values: z.infer<typeof schema>) {
    setMessage("");
    setBusy(true);
    try {
      if (kind === "login") {
        const result = await signIn(values.email!, values.password!);
        if (result.error) { setMessage(result.error); return; }
        router.replace(result.destination!);
        router.refresh();
        return;
      }
      if (kind === "signup") {
        const supabase = createSupabaseBrowserClient();
        const { data, error } = await supabase.auth.signUp({
          email: values.email!,
          password: values.password!,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
            data: { full_name: values.name!.trim(), requested_role: values.requestedRole },
          },
        });
        if (error) {
          setMessage(error.message.toLowerCase().includes("already") ? "An account may already exist for this email. Try signing in or resetting your password." : "We could not create your account. Check your details and try again.");
          return;
        }
        if (data.session) {
          router.replace("/dashboard");
          router.refresh();
          return;
        }
        setMessage("Your account was created, but this Supabase project is still requiring email confirmation. Disable email confirmation in Supabase to use immediate prototype sign-in.");
        return;
      }
      if (kind === "forgot") {
        const supabase = createSupabaseBrowserClient();
        const redirectTo = `${window.location.origin}/auth/callback?type=recovery&next=/reset-password`;
        const { error } = await supabase.auth.resetPasswordForEmail(values.email!, { redirectTo });
        setMessage(error
          ? "We could not start password recovery right now. Please try again later."
          : "If an account matches that email, reset instructions will arrive shortly.");
        return;
      }
      if (kind === "reset") {
        if (!recoveryAllowed) {
          setMessage("This password link is invalid or has expired. Request a new one from Forgot Password.");
          return;
        }
        const result = await updatePassword(values.password!);
        if (result.error) { setMessage(result.error); return; }
        setMessage("Your password was updated. You can now sign in with your new password.");
        window.setTimeout(() => router.replace("/login?password-updated=1"), 900);
      }
    } catch {
      setMessage("Authentication is unavailable right now. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }
  async function signInWithGoogle() {
    setMessage("");
    setBusy(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${window.location.origin}/auth/callback` },
      });
      if (error) setMessage("Google sign-in could not be started. Please try again later.");
    } catch {
      setMessage("Authentication is unavailable right now. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }
  const field = "mt-1 h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 text-sm text-[var(--foreground)] outline-none placeholder:text-[var(--muted-foreground)] focus:border-[var(--brand)] focus:ring-2 focus:ring-[var(--brand)]/20";
  const error = (key: keyof typeof errors) => errors[key]?.message ? <p role="alert" className="mt-1 text-xs text-red-600">{errors[key]?.message}</p> : null;
  if (kind === "reset" && !recoveryAllowed) return <main className="auth-shell min-h-screen px-4 py-6 text-[var(--foreground)]"><section className="mx-auto mt-16 w-full max-w-[460px] rounded-2xl border border-[var(--border)] bg-[var(--card)] p-8"><h1 className="text-2xl font-semibold">Password link required</h1><p className="mt-3 text-sm leading-6 text-[var(--muted-foreground)]">Open a valid password recovery link to set your password. Expired links must be requested again.</p><Link href="/forgot-password" className="mt-5 inline-block font-semibold text-[var(--brand-strong)]">Request a new password link</Link></section></main>;
  return <main className="auth-shell min-h-screen px-4 py-6 text-[var(--foreground)] sm:px-6"><div className="mx-auto flex max-w-6xl items-center justify-between"><Link href="/" className="inline-flex items-center gap-2 font-semibold"><span className="grid size-9 place-items-center rounded-xl bg-[var(--brand)] text-[#15200e]"><Bug size={19}/></span><span>BugTrack<span className="text-[var(--brand-strong)]"> AI</span></span></Link><ThemeToggle /></div>
    <section className="mx-auto mt-8 w-full max-w-[460px] rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-xl shadow-black/5 sm:mt-12 sm:p-9"><h1 className="text-2xl font-semibold tracking-tight sm:text-[28px]">{title}</h1><p className="mt-2 text-sm leading-6 text-[var(--muted-foreground)]">{copy[kind][1]}</p>
      <form className="mt-7 space-y-4" onSubmit={handleSubmit(submit)} noValidate>
        {kind === "signup" && <label className="block text-sm font-medium">Full name<input {...register("name")} autoComplete="name" className={field} placeholder="Your full name" />{error("name")}</label>}
        {kind !== "reset" && <label className="block text-sm font-medium">Email address<input {...register("email")} type="email" autoComplete="email" className={field} placeholder="you@example.com" />{error("email")}</label>}
        {kind === "signup" && <label className="block text-sm font-medium">Account type<select {...register("requestedRole")} className={field} defaultValue=""><option value="" disabled>Select an account type</option><option value="tester">Tester</option><option value="developer">Developer</option><option value="administrator">Administrator</option></select><span className="mt-1 block text-xs text-[var(--muted-foreground)]">This is a request. An administrator must approve access.</span>{error("requestedRole")}</label>}
        {(kind === "login" || kind === "reset" || kind === "signup") && <label className="block text-sm font-medium">{kind === "reset" ? "New password" : "Password"}<span className="relative block"><input {...register("password")} type={show ? "text" : "password"} autoComplete={kind === "login" ? "current-password" : "new-password"} className={`${field} pr-11`} placeholder={kind === "reset" ? "At least 12 characters" : "At least 8 characters"} /><button type="button" aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow(!show)} className="absolute top-1/2 right-3 -translate-y-1/2 text-[var(--muted-foreground)]">{show ? <EyeOff size={17}/> : <Eye size={17}/>}</button></span>{error("password")}</label>}
        {(kind === "reset" || kind === "signup") && <label className="block text-sm font-medium">Confirm password<span className="relative block"><input {...register("confirm")} type={show ? "text" : "password"} autoComplete="new-password" className={`${field} pr-11`} placeholder="Repeat password" /><button type="button" aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow(!show)} className="absolute top-1/2 right-3 -translate-y-1/2 text-[var(--muted-foreground)]">{show ? <EyeOff size={17}/> : <Eye size={17}/>}</button></span>{error("confirm")}</label>}
        {kind === "signup" && <label className="flex items-start gap-2 text-sm"><input {...register("terms")} type="checkbox" className="mt-1 accent-[var(--brand-strong)]"/><span>I agree to the <a href="#terms" className="text-[var(--brand-strong)] underline">Terms and Conditions</a> and <a href="#privacy" className="text-[var(--brand-strong)] underline">Privacy Policy</a>.</span></label>}
        {kind === "signup" && error("terms")}
        {kind === "login" && <div className="flex items-center justify-between text-sm"><label className="flex items-center gap-2"><input name="remember" type="checkbox" className="accent-[var(--brand-strong)]"/>Remember me</label><Link className="font-medium text-[var(--brand-strong)] hover:underline" href="/forgot-password">Forgot Password?</Link></div>}
        <button disabled={busy} className="h-11 w-full rounded-lg bg-[var(--brand)] px-4 text-sm font-semibold text-[#15200e] transition hover:bg-[var(--brand-accent)] disabled:cursor-wait disabled:opacity-60">{busy ? "Please wait…" : ({login:"Login",signup:"Create Account",forgot:"Send Reset Link",reset:"Update Password"}[kind])}</button>
      </form>
      {kind === "login" && <><div className="my-5 flex items-center gap-3 text-xs text-[var(--muted-foreground)]"><span className="h-px flex-1 bg-[var(--border)]"/>OR<span className="h-px flex-1 bg-[var(--border)]"/></div><button type="button" disabled={busy} onClick={signInWithGoogle} className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-[var(--border)] text-sm font-medium transition hover:bg-[var(--muted)] focus-visible:outline-2 focus-visible:outline-[var(--brand)] disabled:opacity-60"><GoogleMark/>Continue with Google</button></>}
      {message && <p role="status" className="mt-4 rounded-lg bg-[var(--muted)] p-3 text-sm leading-5">{message}</p>}
      <div className="mt-6 text-center text-sm text-[var(--muted-foreground)]">{kind === "login" ? <>Need an account? <Link className="font-semibold text-[var(--brand-strong)]" href="/signup">Sign up</Link></> : kind === "signup" ? <>Already registered? <Link className="font-semibold text-[var(--brand-strong)]" href="/login">Log in</Link></> : <Link className="font-semibold text-[var(--brand-strong)]" href="/login">Back to Login</Link>}</div>
    </section><Link href="/" className="mx-auto mt-6 flex w-fit items-center gap-2 text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)]"><ArrowLeft size={15}/>Back to BugTrack AI website</Link></main>;
}
