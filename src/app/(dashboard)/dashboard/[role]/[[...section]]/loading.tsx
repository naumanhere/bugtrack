export default function DashboardSectionLoading() {
  return (
    <div className="space-y-6" aria-label="Loading dashboard" aria-busy="true">
      <div className="h-8 w-56 animate-pulse rounded-lg bg-[var(--muted)]" />
      <div className="h-4 w-[min(520px,90%)] animate-pulse rounded bg-[var(--muted)]" />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => <div key={index} className="h-28 animate-pulse rounded-xl border border-[var(--border)] bg-[var(--card)]" />)}
      </div>
      <div className="grid gap-4 xl:grid-cols-2"><div className="h-64 animate-pulse rounded-xl border border-[var(--border)] bg-[var(--card)]" /><div className="h-64 animate-pulse rounded-xl border border-[var(--border)] bg-[var(--card)]" /></div>
    </div>
  );
}
