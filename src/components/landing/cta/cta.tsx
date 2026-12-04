import Link from "next/link";
import { ArrowUpRight, ArrowRight } from "lucide-react";

export function Cta() {
  return (
    <section id="contact" className="bg-white px-5 pb-20 sm:px-8 sm:pb-24"><div className="relative mx-auto max-w-[1160px] overflow-hidden rounded-2xl bg-[#111611] px-6 py-14 text-center text-white sm:px-12 sm:py-[72px]"><div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-40 size-[360px] rounded-full bg-lime-500/15 blur-[90px]" /><div aria-hidden="true" className="pointer-events-none absolute -bottom-48 left-[-20px] size-[300px] rounded-full bg-lime-400/10 blur-[90px]" /><div className="relative"><p className="mb-4 text-[11px] font-semibold uppercase tracking-[.18em] text-lime-700">Make your next release clearer</p><h2 className="mx-auto max-w-[720px] text-4xl leading-[1.1] font-semibold tracking-[-.045em] sm:text-[52px]">Ready to transform your development workflow?</h2><p className="mx-auto mt-5 max-w-[570px] text-[14px] leading-6 text-slate-300">Bring development, testing and bug tracking together with BugTrack AI.</p><Link href="/signup" className="mt-8 inline-flex h-12 items-center gap-2 rounded-lg bg-lime-300 px-5 text-sm font-semibold text-[#07111f] transition hover:bg-lime-200">Get started <ArrowUpRight size={16} /></Link><a href="#home" className="ml-4 inline-flex h-12 items-center gap-2 rounded-lg px-4 text-sm font-medium text-white/80 transition hover:text-white">Back to top <ArrowRight size={15} className="-rotate-45" /></a></div></div></section>
  );
}
