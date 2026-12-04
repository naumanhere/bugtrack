import { Check, GitBranch, Layers3, MessageSquareText, Sparkles, Target, Workflow } from "lucide-react";

const benefits = [
  { icon: Workflow, text: "A unified development workflow" },
  { icon: MessageSquareText, text: "Better team collaboration" },
  { icon: Sparkles, text: "AI-assisted productivity" },
  { icon: Target, text: "Organized bug management" },
  { icon: GitBranch, text: "Controlled code publishing" },
  { icon: Layers3, text: "Clear task progress" },
];

export function Benefits() {
  return (
    <section className="bg-white py-24 sm:py-28"><div className="mx-auto grid max-w-[1160px] gap-12 px-5 sm:px-8 lg:grid-cols-[.9fr_1.1fr] lg:items-center lg:gap-20"><div><p className="mb-4 text-[11px] font-semibold uppercase tracking-[.18em] text-lime-700">Why BugTrack AI</p><h2 className="max-w-[470px] text-4xl leading-[1.12] font-semibold tracking-[-.045em] text-slate-950 sm:text-[46px]">Less scattered work.<br />More forward motion.</h2><p className="mt-6 max-w-[450px] text-[14px] leading-7 text-slate-600">Give every role a shared view of progress, and keep each step from planning through review connected.</p></div><div className="grid gap-3 sm:grid-cols-2">{benefits.map(({ icon: Icon, text }) => <div key={text} className="flex min-h-[72px] items-center gap-3 rounded-xl border border-slate-200 bg-white px-4"><span className="grid size-9 shrink-0 place-items-center rounded-lg bg-lime-50 text-lime-800"><Icon size={16} /></span><span className="text-[13px] font-medium text-slate-800">{text}</span><Check size={14} className="ml-auto shrink-0 text-emerald-500" /></div>)}</div></div></section>
  );
}
