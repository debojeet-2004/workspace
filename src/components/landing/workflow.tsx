import { ArrowRight, BookOpenText, CircleDot, FolderKanban } from "lucide-react";

const steps = [
  {
    number: "01",
    icon: FolderKanban,
    title: "Set up the project",
    text: "Bring the project details and team into a shared workspace.",
    label: "PROJECT",
  },
  {
    number: "02",
    icon: CircleDot,
    title: "Keep work moving",
    text: "Create issues, set priorities, and see what needs attention.",
    label: "ISSUES",
  },
  {
    number: "03",
    icon: BookOpenText,
    title: "Make knowledge useful",
    text: "Add project PDFs, then ask the assistant questions grounded in them.",
    label: "DOCUMENTS + AI",
  },
];

export default function Workflow() {
  return (
    <section
      id="workflow"
      className="scroll-mt-20 border-y border-[#202520]/10 bg-[#f0f1e9] px-5 py-20 sm:px-8 sm:py-28"
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#71823e]">
              A simple rhythm
            </p>
            <h2 className="mt-4 max-w-xl font-serif text-4xl leading-[1.06] tracking-[-0.06em] sm:text-5xl">
              From first brief
              <br className="hidden sm:block" /> to a better answer.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-6 text-[#70776d] md:pb-1">
            Keep the plan, the day-to-day work, and the project knowledge
            connected as your team builds.
          </p>
        </div>

        <div className="mt-12 grid gap-0 border-y border-[#202520]/15 md:mt-16 md:grid-cols-3">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <article
                key={step.number}
                className={`relative py-7 md:py-8 ${index > 0 ? "border-t border-[#202520]/15 md:border-l md:border-t-0" : ""} ${index > 0 ? "md:pl-8" : "md:pr-8"} ${index < steps.length - 1 ? "md:pr-8" : ""}`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-[#8b9287]">
                    {step.number}
                  </span>
                  <span className="flex size-10 items-center justify-center rounded-xl border border-[#202520]/10 bg-[#f9faf5] text-[#71823e]">
                    <Icon aria-hidden="true" className="size-[18px]" />
                  </span>
                </div>
                <p className="mt-8 text-[9px] font-semibold tracking-[0.16em] text-[#899080]">
                  {step.label}
                </p>
                <h3 className="mt-2 text-lg font-semibold tracking-[-0.04em]">
                  {step.title}
                </h3>
                <p className="mt-2 max-w-xs text-sm leading-6 text-[#70776d]">
                  {step.text}
                </p>
                {index < steps.length - 1 && (
                  <span className="absolute -right-3 top-1/2 z-10 hidden size-6 -translate-y-1/2 items-center justify-center rounded-full border border-[#202520]/15 bg-[#f0f1e9] text-[#737b6d] md:flex">
                    <ArrowRight aria-hidden="true" className="size-3" />
                  </span>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
