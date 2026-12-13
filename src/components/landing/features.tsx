import {
  ArrowUpRight,
  Check,
  CircleDot,
  LayoutDashboard,
  ListChecks,
  UsersRound,
} from "lucide-react";

const capabilities = [
  {
    number: "01",
    title: "Projects with a home",
    description:
      "Keep project details, progress, and working context together instead of scattered across tools.",
    icon: LayoutDashboard,
    tone: "bg-[#e9eddf] text-[#5f7730]",
  },
  {
    number: "02",
    title: "Issues that move",
    description:
      "Track bugs, features, and improvements by status, priority, owner, and deadline.",
    icon: CircleDot,
    tone: "bg-[#f2e7db] text-[#9a6d44]",
  },
  {
    number: "03",
    title: "A team on the same page",
    description:
      "Bring project members together with roles that make ownership and access clear.",
    icon: UsersRound,
    tone: "bg-[#e2e8e4] text-[#4f7664]",
  },
];

export default function Features() {
  return (
    <section id="features" className="scroll-mt-20 bg-[#fffefa] px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-8 border-b border-[#202520]/12 pb-9 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#71823e]">
              The project, in focus
            </p>
            <h2 className="mt-4 max-w-2xl font-serif text-4xl leading-[1.05] tracking-[-0.06em] sm:text-5xl">
              Less tab-hopping.
              <br className="hidden sm:block" /> More forward motion.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-6 text-[#70776d] md:pb-1">
            The everyday tools your team needs, organized around the project
            itself.
          </p>
        </div>

        <div className="grid gap-x-12 md:grid-cols-[0.82fr_1.18fr]">
          <div className="py-9 md:py-12">
            <div className="flex items-start gap-4">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#e9eddf] text-[#5f7730]">
                <ListChecks aria-hidden="true" className="size-[18px]" />
              </div>
              <div>
                <h3 className="text-[17px] font-semibold tracking-[-0.03em]">
                  A clear view of the work
                </h3>
                <p className="mt-2 max-w-md text-sm leading-6 text-[#70776d]">
                  Move from a project overview to the issue that needs attention
                  without losing the thread.
                </p>
              </div>
            </div>
            <div className="mt-8 space-y-0 border-t border-[#202520]/10">
              {capabilities.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.number}
                    className="grid grid-cols-[36px_1fr] gap-3 border-b border-[#202520]/10 py-5"
                  >
                    <span className="pt-1 font-mono text-[10px] text-[#92998e]">
                      {item.number}
                    </span>
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="text-sm font-semibold">{item.title}</h3>
                        <p className="mt-1.5 max-w-sm text-xs leading-5 text-[#747b71]">
                          {item.description}
                        </p>
                      </div>
                      <span className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${item.tone}`}>
                        <Icon aria-hidden="true" className="size-4" />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="relative flex min-h-[390px] items-center overflow-hidden rounded-[22px] bg-[#202520] p-5 text-white sm:p-8 md:my-10">
            <div className="absolute right-0 top-0 h-56 w-56 rounded-full border border-white/10" />
            <div className="absolute -right-10 top-12 h-44 w-44 rounded-full border border-white/10" />
            <div className="relative w-full">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <p className="text-[9px] font-semibold uppercase tracking-[0.17em] text-white/45">
                    Atlas Web / Issues
                  </p>
                  <h3 className="mt-1.5 text-base font-medium tracking-tight">
                    Sprint 08
                  </h3>
                </div>
                <span className="rounded-full border border-white/15 px-2.5 py-1 text-[9px] text-white/65">
                  6 issues
                </span>
              </div>

              <div className="divide-y divide-white/10 border-y border-white/10">
                {[
                  {
                    id: "WEB-42",
                    title: "Document search results",
                    label: "FEATURE",
                    person: "ML",
                    accent: "bg-[#d8f36a]",
                  },
                  {
                    id: "WEB-38",
                    title: "Fix issue detail overflow",
                    label: "BUG",
                    person: "JD",
                    accent: "bg-[#edb47e]",
                  },
                  {
                    id: "WEB-35",
                    title: "Add project activity summary",
                    label: "IMPROVEMENT",
                    person: "AK",
                    accent: "bg-[#b8c5ec]",
                  },
                ].map((issue) => (
                  <div
                    key={issue.id}
                    className="flex items-center gap-3 py-4"
                  >
                    <span className={`size-2 rounded-sm ${issue.accent}`} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium text-white/90">
                        {issue.title}
                      </p>
                      <div className="mt-1.5 flex items-center gap-2">
                        <span className="font-mono text-[9px] text-white/40">
                          {issue.id}
                        </span>
                        <span className="rounded bg-white/10 px-1.5 py-0.5 text-[7px] tracking-wide text-white/55">
                          {issue.label}
                        </span>
                      </div>
                    </div>
                    <span className="flex size-7 items-center justify-center rounded-full bg-white/10 text-[8px] font-medium text-white/80">
                      {issue.person}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex items-center justify-between text-[10px] text-white/50">
                <span className="flex items-center gap-2">
                  <Check aria-hidden="true" className="size-3.5 text-[#d8f36a]" />
                  Every issue has a place
                </span>
                <ArrowUpRight aria-hidden="true" className="size-4" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
