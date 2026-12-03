import Link from "next/link";
import { ArrowUpRight, Bug, Menu } from "lucide-react";

const links = [
  ["About", "#about"],
  ["Features", "#features"],
  ["How it works", "#how-it-works"],
  ["Contact", "#contact"],
];

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#08111f]/90 text-white backdrop-blur-xl">
      <nav aria-label="Main navigation" className="mx-auto flex h-[76px] max-w-[1240px] items-center justify-between px-5 sm:px-8">
        <Link href="#home" className="flex items-center gap-2.5" aria-label="BugTrack AI home">
          <span className="grid size-9 place-items-center rounded-xl bg-cyan-300 text-[#07111f]"><Bug size={19} strokeWidth={2.4} /></span>
          <span className="text-[17px] font-semibold tracking-tight">bugtrack<span className="text-cyan-300">.ai</span></span>
        </Link>
        <div className="hidden items-center gap-8 md:flex">
          {links.map(([label, href]) => <a key={label} href={href} className="text-[13px] text-slate-300 transition hover:text-cyan-200">{label}</a>)}
        </div>
        <div className="hidden items-center gap-5 sm:flex">
          <Link href="/login" className="text-[13px] text-slate-200 transition hover:text-white">Login</Link>
          <Link href="#contact" className="inline-flex h-10 items-center gap-2 rounded-lg bg-cyan-300 px-4 text-[13px] font-semibold text-[#07111f] transition hover:bg-cyan-200">Get started <ArrowUpRight size={15} /></Link>
        </div>
        <details className="group relative sm:hidden">
          <summary aria-label="Open navigation menu" className="grid size-10 cursor-pointer list-none place-items-center rounded-lg border border-white/15 text-white [&::-webkit-details-marker]:hidden"><Menu size={19} /></summary>
          <div className="absolute right-0 top-12 flex w-56 flex-col gap-1 rounded-xl border border-white/10 bg-[#101c2c] p-2 shadow-xl">
            {links.map(([label, href]) => <a key={label} href={href} className="rounded-lg px-3 py-2.5 text-sm text-slate-200 hover:bg-white/5">{label}</a>)}
            <Link href="/login" className="rounded-lg px-3 py-2.5 text-sm text-slate-200 hover:bg-white/5">Login</Link>
            <Link href="#contact" className="m-1 rounded-lg bg-cyan-300 px-3 py-2.5 text-center text-sm font-semibold text-[#07111f]">Get started</Link>
          </div>
        </details>
      </nav>
    </header>
  );
}
