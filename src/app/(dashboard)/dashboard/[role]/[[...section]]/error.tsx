"use client";

import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";

export default function DashboardSectionError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Dashboard section failed to load", error);
  }, [error]);

  return (
    <main className="grid min-h-[55vh] place-items-center px-5 py-12 text-[var(--foreground)]">
      <section className="w-full max-w-lg rounded-2xl border border-[var(--border)] bg-[var(--card)] p-8 text-center">
        <span className="mx-auto grid size-11 place-items-center rounded-xl bg-amber-500/10 text-amber-600"><AlertTriangle size={20} /></span>
        <h1 className="mt-4 text-lg font-semibold">This workspace could not load</h1>
        <p className="mt-2 text-sm leading-6 text-[var(--muted-foreground)]">Try loading this page again. If the problem continues, check your connection or contact your workspace administrator.</p>
        <button type="button" onClick={() => reset()} className="mt-5 h-10 rounded-lg bg-[var(--brand)] px-4 text-xs font-semibold text-[#172314]">Try again</button>
      </section>
    </main>
  );
}
