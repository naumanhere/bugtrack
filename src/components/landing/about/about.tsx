import { ArrowRight, Check, Code2, ShieldCheck, Users } from "lucide-react";

const roles = [
  { icon: ShieldCheck, name: "Administrator", text: "Set up projects, assign work and review submissions." },
  { icon: Code2, name: "Developer", text: "Build with AI assistance and keep changes in context." },
  { icon: Users, name: "Tester", text: "Validate features, record results and report bugs." },
];

export function About() {
  return (
    <section id="about" className="bg-white py-24 sm:py-28">
      <div className="mx-auto grid max-w-[1160px] gap-12 px-5 sm:px-8 lg:grid-cols-[.9fr_1.1fr] lg:gap-20">
        <div><p className="mb-4 text-[11px] font-semibold uppercase tracking-[.18em] text-lime-700">One connected workflow</p><h2 className="max-w-[470px] text-4xl leading-[1.12] font-semibold tracking-[-.045em] text-slate-950 sm:text-[46px]">One platform.<br />Complete development workflow.</h2><p className="mt-6 max-w-[470px] text-[15px] leading-7 text-slate-600">Bring the people and the work together. BugTrack AI is designed to connect project planning, code creation, testing and bug resolution in one shared flow.</p><a href="#how-it-works" className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-lime-800 hover:text-lime-900">See how teams work <ArrowRight size={15} /></a></div>
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">{roles.map(({ icon: Icon, name, text }, index) => <div key={name} className="flex gap-4 rounded-xl border border-slate-200 bg-slate-50/80 p-5 transition hover:border-lime-200 hover:bg-white"><div className="grid size-10 shrink-0 place-items-center rounded-lg bg-white text-lime-800 shadow-sm ring-1 ring-slate-200/80"><Icon size={18} /></div><div><div className="flex items-center gap-2"><h3 className="text-sm font-semibold text-slate-900">{name}</h3><span className="text-[10px] text-slate-400">0{index + 1}</span></div><p className="mt-1 text-[13px] leading-5 text-slate-600">{text}</p></div><Check size={15} className="ml-auto mt-1 hidden shrink-0 text-emerald-500 sm:block" /></div>)}</div>
      </div>
    </section>
  );
}
