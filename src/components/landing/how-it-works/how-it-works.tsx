import { ArrowRight, ClipboardList, Code2, GitPullRequest, TestTube2 } from "lucide-react";

const steps = [
  { icon: ClipboardList, number: "01", title: "Plan the work", text: "The administrator creates a project and assigns clear tasks." },
  { icon: Code2, number: "02", title: "Build with support", text: "The developer works through the task with an AI coding agent." },
  { icon: TestTube2, number: "03", title: "Test and report", text: "The tester checks the work and records any bugs found." },
  { icon: GitPullRequest, number: "04", title: "Review and publish", text: "The administrator reviews submissions and manages GitHub publishing." },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-white py-24 sm:py-28">
      <div className="mx-auto max-w-[1160px] px-5 sm:px-8"><div className="mb-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><p className="mb-4 text-[11px] font-semibold uppercase tracking-[.18em] text-lime-700">From task to release</p><h2 className="max-w-[590px] text-4xl font-semibold tracking-[-.045em] text-slate-950 sm:text-[46px]">A workflow everyone can follow</h2></div><p className="max-w-[340px] text-[14px] leading-6 text-slate-600">Each handoff is clear, so the whole team can see what is happening and what comes next.</p></div>
        <div className="grid gap-4 md:grid-cols-4">{steps.map(({ icon: Icon, number, title, text }, index) => <article key={number} className="relative rounded-xl border border-slate-200 p-5 sm:p-6"><div className="mb-8 flex items-center justify-between"><span className="grid size-11 place-items-center rounded-xl bg-[var(--section-contrast)] text-lime-700"><Icon size={19} /></span><span className="text-xs font-medium tracking-widest text-slate-400">{number}</span></div><h3 className="text-[16px] font-semibold text-slate-950">{title}</h3><p className="mt-2 text-[13px] leading-6 text-slate-600">{text}</p>{index < steps.length - 1 && <span aria-hidden="true" className="absolute -right-[17px] top-[41px] z-10 hidden size-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-400 md:flex"><ArrowRight size={13} /></span>}</article>)}</div>
      </div>
    </section>
  );
}
