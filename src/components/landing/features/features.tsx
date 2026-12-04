import { Bot, Bug, Code2, GitBranch, Layers3, LockKeyhole, ListChecks, UsersRound } from "lucide-react";

const features = [
  { icon: Bot, title: "AI-powered development", text: "OpenHands AI Agent can assist developers with code generation and modifications." },
  { icon: Bug, title: "Intelligent bug tracking", text: "Report, assign and follow software bugs through to resolution." },
  { icon: ListChecks, title: "Automated testing", text: "A planned workflow for Playwright and Vitest testing support." },
  { icon: UsersRound, title: "Collaborative workspace", text: "Purposeful workspaces for administrators, testers and developers." },
  { icon: Code2, title: "Integrated code editor", text: "Monaco Editor brings a familiar editing experience into the workflow." },
  { icon: LockKeyhole, title: "Isolated execution", text: "E2B provides isolated environments for secure code execution." },
  { icon: Layers3, title: "Project management", text: "Keep projects, tasks and submissions organized and visible." },
  { icon: GitBranch, title: "GitHub workflow", text: "An administrator-controlled path for publishing approved code." },
];

export function Features() {
  return (
    <section id="features" className="bg-[#f6f8fb] py-24 sm:py-28">
      <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
        <div className="mx-auto mb-12 max-w-[620px] text-center"><p className="mb-4 text-[11px] font-semibold uppercase tracking-[.18em] text-lime-700">A calmer way to ship</p><h2 className="text-4xl font-semibold tracking-[-.045em] text-slate-950 sm:text-[46px]">Everything your workflow needs</h2><p className="mt-5 text-[15px] leading-7 text-slate-600">A considered toolkit that helps your team move from idea to tested, reviewed work.</p></div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{features.map(({ icon: Icon, title, text }, index) => <article key={title} className="group min-h-[204px] rounded-xl border border-slate-200/80 bg-white p-5 transition duration-200 hover:-translate-y-1 hover:border-lime-200 hover:shadow-[0_12px_32px_-20px_rgba(37,99,235,.25)]"><div className="flex items-center justify-between"><span className="grid size-10 place-items-center rounded-lg bg-lime-50 text-lime-800 transition group-hover:bg-lime-700 group-hover:text-white"><Icon size={18} /></span><span className="text-[10px] font-medium text-slate-300">0{index + 1}</span></div><h3 className="mt-5 text-[15px] font-semibold text-slate-900">{title}</h3><p className="mt-2 text-[12px] leading-5 text-slate-600">{text}</p></article>)}</div>
      </div>
    </section>
  );
}
