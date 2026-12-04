import Link from "next/link";
import { ArrowUpRight, Bug, Menu } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

const links = [
  ["About", "#about"],
  ["Features", "#features"],
  ["How it works", "#how-it-works"],
  ["Contact", "#contact"],
];

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--background)]/90 text-[var(--foreground)] backdrop-blur-xl">
      <nav aria-label="Main navigation" className="mx-auto flex h-[76px] max-w-[1240px] items-center justify-between px-5 sm:px-8">
        <Link href="#home" className="flex items-center gap-2.5" aria-label="BugTrack AI home">
          <span className="grid size-9 place-items-center rounded-xl bg-[var(--brand)] text-[#15200e]"><Bug size={19} strokeWidth={2.4} /></span>
          <span className="text-[17px] font-semibold tracking-tight">bugtrack<span className="text-[var(--brand-strong)]">.ai</span></span>
        </Link>
        <div className="hidden items-center gap-8 md:flex">
          {links.map(([label, href]) => <a key={label} href={href} className="text-[13px] text-[var(--muted-foreground)] transition hover:text-[var(--brand-strong)]">{label}</a>)}
        </div>
        <div className="hidden items-center gap-4 sm:flex">
          <Link href="/login" className="text-[13px] text-[var(--foreground)] transition hover:text-[var(--brand-strong)]">Login</Link>
          <Link href="/signup" className="inline-flex h-10 items-center gap-2 rounded-lg bg-[var(--brand)] px-4 text-[13px] font-semibold text-[#15200e] transition hover:bg-[var(--brand-accent)]">Get started <ArrowUpRight size={15} /></Link>
          <ThemeToggle />
        </div>
        <details className="group relative sm:hidden">
          <summary aria-label="Open navigation menu" className="grid size-10 cursor-pointer list-none place-items-center rounded-lg border border-[var(--border)] text-[var(--foreground)] [&::-webkit-details-marker]:hidden"><Menu size={19} /></summary>
          <div className="absolute right-0 top-12 flex w-56 flex-col gap-1 rounded-xl border border-[var(--border)] bg-[var(--card)] p-2 shadow-xl">
            {links.map(([label, href]) => <a key={label} href={href} className="rounded-lg px-3 py-2.5 text-sm text-[var(--foreground)] hover:bg-[var(--muted)]">{label}</a>)}
            <Link href="/login" className="rounded-lg px-3 py-2.5 text-sm text-[var(--foreground)] hover:bg-[var(--muted)]">Login</Link>
            <Link href="/signup" className="m-1 rounded-lg bg-[var(--brand)] px-3 py-2.5 text-center text-sm font-semibold text-[#15200e]">Get started</Link>
            <ThemeToggle />
          </div>
        </details>
      </nav>
    </header>
  );
}
