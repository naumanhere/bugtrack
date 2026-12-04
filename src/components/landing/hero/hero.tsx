import Link from "next/link";
import { Activity, ArrowDown, ArrowRight, ArrowUpRight, Bot, Check, Circle, Code2, FileCode2, Folder, GitBranch, Plus, Search, ShieldCheck, Sparkles, Terminal, X } from "lucide-react";

const files = ["src", "components", "Button.tsx", "dashboard.tsx", "tests", "auth.spec.ts"];

export function Hero() {
  return (
    <section id="home" className="relative overflow-hidden bg-[var(--section-contrast)] text-[var(--section-contrast-text)]">
      <div aria-hidden="true" className="pointer-events-none absolute -right-36 top-4 size-[560px] rounded-full bg-lime-500/10 blur-[120px]" />
      <div aria-hidden="true" className="pointer-events-none absolute left-[24%] top-[410px] size-[300px] rounded-full bg-lime-400/10 blur-[100px]" />
      <div className="relative mx-auto grid max-w-[1240px] items-center gap-14 px-5 pb-24 pt-16 sm:px-8 lg:grid-cols-[.88fr_1.12fr] lg:gap-12 lg:pb-28 lg:pt-[92px]">
        <div className="relative z-10 max-w-[560px]">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-lime-300/20 bg-lime-300/[0.07] px-3.5 py-2 text-[11px] font-medium tracking-wide text-lime-800"><Sparkles size={14} className="text-lime-700" /> A clearer way to build software</div>
          <h1 className="text-[clamp(42px,5.1vw,68px)] leading-[1.06] font-semibold tracking-[-0.055em]">Build smarter.<br />Test better.<br /><span className="text-lime-700">Track everything.</span></h1>
          <p className="mt-6 max-w-[480px] text-[16px] leading-7 text-slate-600">BugTrack AI brings AI-powered development, intelligent testing and collaborative bug tracking into one unified platform.</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/signup" className="inline-flex h-12 items-center gap-2 rounded-lg bg-lime-300 px-5 text-sm font-semibold text-[#07111f] transition hover:bg-lime-200">Get started <ArrowUpRight size={16} /></Link>
            <a href="#features" className="inline-flex h-12 items-center gap-2 rounded-lg border border-slate-300 px-5 text-sm font-medium text-slate-800 transition hover:border-lime-600 hover:bg-lime-50">Explore features <ArrowRight size={15} /></a>
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-slate-600">
            <span className="inline-flex items-center gap-2"><Check size={14} className="text-lime-700" /> One connected workflow</span>
            <span className="inline-flex items-center gap-2"><Check size={14} className="text-lime-700" /> Built for your whole team</span>
          </div>
        </div>
        <div className="relative min-w-0 lg:translate-x-3">
          <div className="absolute -inset-6 rounded-[32px] bg-lime-500/[0.08] blur-2xl" />
          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0d1726] shadow-[0_32px_100px_-35px_rgba(0,0,0,.8)]">
            <div className="flex h-12 items-center justify-between border-b border-white/[0.08] px-4">
              <div className="flex items-center gap-2"><span className="size-2.5 rounded-full bg-[#ff6c62]" /><span className="size-2.5 rounded-full bg-[#f7c75f]" /><span className="size-2.5 rounded-full bg-[#53cf92]" /><span className="ml-3 text-[11px] text-slate-400">BugTrack workspace</span></div>
              <div className="flex items-center gap-2 text-[10px] text-slate-500"><span className="size-1.5 rounded-full bg-emerald-400" /> Preview</div>
            </div>
            <div className="flex min-h-[350px] sm:min-h-[400px]">
              <aside className="hidden w-[145px] shrink-0 border-r border-white/[0.07] p-3 sm:block">
                <div className="mb-4 flex items-center gap-2 rounded-md bg-white/[0.05] px-2 py-2 text-[10px] text-slate-300"><Folder size={12} className="text-lime-700" /> Atlas project</div>
                <div className="mb-2 px-2 text-[9px] font-medium uppercase tracking-wider text-slate-600">Explorer</div>
                {files.map((file, i) => <div key={file} className={`flex items-center gap-2 rounded px-2 py-1.5 text-[10px] ${i === 2 ? "bg-lime-300/10 text-lime-800" : "text-slate-400"}`}><span className="text-slate-600">{i < 2 || i === 4 ? <Folder size={11} /> : <FileCode2 size={11} />}</span>{file}</div>)}
                <div className="mt-7 rounded-lg border border-white/[0.07] p-2.5"><div className="flex items-center gap-1.5 text-[9px] text-slate-400"><GitBranch size={11} /> feature/auth-flow</div><div className="mt-2 flex items-center gap-1.5 text-[9px] text-emerald-300"><Check size={11} /> All changes saved</div></div>
              </aside>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex h-9 items-center justify-between border-b border-white/[0.07] px-3"><div className="flex items-center gap-2 text-[10px] text-slate-400"><Code2 size={12} className="text-lime-700" /> Button.tsx <X size={11} className="ml-1" /></div><div className="flex items-center gap-2 text-slate-500"><Search size={12} /><Plus size={13} /></div></div>
                <div className="flex flex-1 flex-col justify-between p-3 sm:p-4">
                  <div className="overflow-hidden font-mono text-[9px] leading-[1.8] sm:text-[10px]"><div className="flex"><span className="mr-4 w-3 text-right text-slate-700">1</span><span className="text-fuchsia-300">import</span><span className="text-slate-300"> {"{ Button }"} </span><span className="text-fuchsia-300">from</span><span className="text-emerald-300"> &quot;@/ui/button&quot;</span></div><div className="mt-1 flex"><span className="mr-4 w-3 text-right text-slate-700">2</span></div><div className="flex"><span className="mr-4 w-3 text-right text-slate-700">3</span><span className="text-fuchsia-300">export function</span><span className="text-lime-200"> LoginForm</span><span className="text-slate-300">() {"{"}</span></div><div className="flex"><span className="mr-4 w-3 text-right text-slate-700">4</span><span className="ml-4 text-fuchsia-300">return</span><span className="text-slate-300"> (</span></div><div className="flex"><span className="mr-4 w-3 text-right text-slate-700">5</span><span className="ml-8 text-slate-300">&lt;</span><span className="text-lime-700">Button</span><span className="text-slate-300"> variant=</span><span className="text-emerald-300">&quot;primary&quot;</span><span className="text-slate-300">&gt;</span></div><div className="flex"><span className="mr-4 w-3 text-right text-slate-700">6</span><span className="ml-12 text-slate-300">Continue with email</span></div><div className="flex"><span className="mr-4 w-3 text-right text-slate-700">7</span><span className="ml-8 text-slate-300">&lt;/</span><span className="text-lime-700">Button</span><span className="text-slate-300">&gt;</span></div><div className="flex"><span className="mr-4 w-3 text-right text-slate-700">8</span><span className="ml-4 text-slate-300">)</span></div><div className="flex"><span className="mr-4 w-3 text-right text-slate-700">9</span><span className="text-slate-300">{"}"}</span></div></div>
                  <div className="mt-5 grid gap-3 md:grid-cols-[1.1fr_.9fr]">
                    <div className="rounded-lg border border-white/[0.08] bg-[#101e2e] p-3"><div className="mb-2 flex items-center justify-between text-[9px] font-medium text-slate-300"><span className="flex items-center gap-1.5"><Bot size={12} className="text-lime-700" /> AI assistant</span><span className="text-slate-600">Suggested</span></div><p className="text-[9px] leading-4 text-slate-400">Add an accessible loading state to this button component.</p><div className="mt-2 inline-flex items-center gap-1 text-[9px] text-lime-700"><Sparkles size={10} /> Review suggestion <ArrowRight size={10} /></div></div>
                    <div className="rounded-lg border border-white/[0.08] bg-[#101e2e] p-3"><div className="mb-2 flex items-center justify-between text-[9px] font-medium text-slate-300"><span className="flex items-center gap-1.5"><Activity size={12} className="text-emerald-300" /> Test run</span><span className="text-slate-600">Latest</span></div><div className="flex items-center gap-1.5 text-[9px] text-emerald-300"><Check size={10} /> 18 passed</div><div className="mt-1 text-[9px] text-slate-500">2 suites · 1.24s</div></div>
                  </div>
                </div>
                <div className="flex h-8 items-center justify-between border-t border-white/[0.07] px-3 text-[9px] text-slate-500"><span className="flex items-center gap-1.5"><Terminal size={11} /> Ready</span><span className="flex items-center gap-1"><ShieldCheck size={11} /> Isolated workspace</span></div>
              </div>
              <div className="absolute -right-2 top-[42%] hidden rounded-xl border border-white/10 bg-[#132136] px-3 py-2.5 shadow-xl md:block"><div className="flex items-center gap-2"><span className="grid size-6 place-items-center rounded-md bg-emerald-400/10 text-emerald-300"><Check size={13} /></span><div><div className="text-[10px] font-medium text-white">Build status</div><div className="text-[9px] text-slate-400">All checks passed</div></div></div></div>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-center gap-2 text-[10px] text-slate-500"><Circle size={6} className="fill-lime-300 text-lime-700" /> A workspace preview — product capabilities are in development</div>
        </div>
      </div>
      <a href="#about" aria-label="Scroll to learn more" className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 text-slate-500 transition hover:text-lime-700 lg:block"><ArrowDown size={16} /></a>
    </section>
  );
}
