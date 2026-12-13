import Link from "next/link";
import {
  ArrowDownRight,
  ArrowUpRight,
  Check,
  Circle,
  Command,
  Layers3,
  Plus,
  Search,
  Sparkles,
} from "lucide-react";

const columns = [
  {
    title: "TO DO",
    count: "03",
    cards: [
      { code: "WEB-24", title: "Review onboarding flow", tone: "bg-[#e6e8df]" },
      { code: "WEB-31", title: "Add empty states", tone: "bg-[#f3e5d7]" },
    ],
  },
  {
    title: "IN PROGRESS",
    count: "02",
    cards: [
      { code: "WEB-18", title: "Build project overview", tone: "bg-[#dce7dc]" },
      { code: "WEB-29", title: "Tighten mobile spacing", tone: "bg-[#e4e0ef]" },
    ],
  },
  {
    title: "IN REVIEW",
    count: "01",
    cards: [{ code: "WEB-16", title: "Invite teammates", tone: "bg-[#f1e8cd]" }],
  },
];

export default function Hero() {
  return (
    <section className="relative px-5 pb-20 pt-14 sm:px-8 sm:pt-20 lg:pb-28 lg:pt-24">
      <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[0.88fr_1.12fr] lg:gap-10">
        <div className="relative z-10 max-w-xl">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#202520]/10 bg-white/70 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#52604e]">
            <span className="size-1.5 rounded-full bg-[#8da83d]" />
            A clearer way to build together
          </div>
          <h1 className="max-w-[620px] font-serif text-[clamp(3.35rem,7vw,6.35rem)] leading-[0.93] tracking-[-0.075em] text-[#202520]">
            Make room for{" "}
            <span className="italic text-[#70872e]">the work</span> that
            matters.
          </h1>
          <p className="mt-7 max-w-[460px] text-[16px] leading-7 text-[#687067] sm:text-[17px]">
            Projects, issues, and the knowledge behind them - finally working
            from the same place. Built for teams who make software.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/login"
              className="inline-flex h-12 items-center gap-2 rounded-full bg-[#202520] px-5 text-sm font-medium text-white transition-all hover:bg-[#384238] hover:shadow-lg"
            >
              Start with Workspace
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </Link>
            <a
              href="#features"
              className="inline-flex h-12 items-center gap-2 rounded-full px-4 text-sm font-medium text-[#4c554c] transition-colors hover:bg-[#202520]/5"
            >
              Explore the platform
              <ArrowDownRight aria-hidden="true" className="size-4" />
            </a>
          </div>
          <div className="mt-9 flex items-center gap-3 text-xs text-[#737a70]">
            <div className="flex -space-x-2">
              {["bg-[#c6d1b3]", "bg-[#e9c9ad]", "bg-[#c9c4d7]"].map(
                (color, index) => (
                  <span
                    key={color}
                    className={`flex size-7 items-center justify-center rounded-full border-2 border-[#f7f7f2] ${color} text-[9px] font-semibold text-[#374035]`}
                  >
                    {["D", "M", "A"][index]}
                  </span>
                ),
              )}
            </div>
            <span>One home for the whole project</span>
          </div>
        </div>

        <div className="relative min-w-0 lg:translate-x-5">
          <div className="absolute -left-7 top-16 hidden h-36 w-36 rounded-full border border-[#8da83d]/25 lg:block" />
          <div className="absolute -right-4 -top-5 hidden h-14 w-14 rounded-full bg-[#e8edda] lg:block" />
          <div className="relative overflow-hidden rounded-[22px] border border-[#202520]/20 bg-[#202520] p-1.5 shadow-[0_35px_80px_-40px_rgba(27,35,27,0.42)] sm:rounded-[28px] sm:p-2">
            <div className="overflow-hidden rounded-[16px] bg-[#f7f8f3] sm:rounded-[21px]">
              <div className="flex h-11 items-center justify-between border-b border-[#202520]/10 bg-white px-3 sm:h-12 sm:px-4">
                <div className="flex items-center gap-2">
                  <span className="flex size-6 items-center justify-center rounded-md bg-[#202520] text-[#d8f36a]">
                    <Layers3 aria-hidden="true" className="size-3.5" />
                  </span>
                  <span className="text-[10px] font-semibold tracking-tight text-[#3d453c] sm:text-xs">
                    workspace
                  </span>
                  <span className="text-[#b8bdb4]">/</span>
                  <span className="max-w-24 truncate text-[10px] text-[#737a70] sm:max-w-none sm:text-xs">
                    Atlas Web
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="hidden items-center gap-1 rounded-md border border-[#202520]/10 px-2 py-1 text-[9px] text-[#858c81] sm:flex">
                    <Search aria-hidden="true" className="size-3" />
                    Search
                    <Command aria-hidden="true" className="ml-1 size-2.5" />
                    K
                  </span>
                  <span className="flex size-6 items-center justify-center rounded-full bg-[#dfc9b8] text-[9px] font-semibold text-[#554438]">
                    JD
                  </span>
                </div>
              </div>

              <div className="flex min-h-[310px] sm:min-h-[378px]">
                <aside className="hidden w-[128px] shrink-0 border-r border-[#202520]/8 bg-[#f1f2ec] p-3 sm:block">
                  <p className="px-2 pb-2 text-[8px] font-semibold uppercase tracking-[0.15em] text-[#a0a69a]">
                    Workspace
                  </p>
                  <div className="space-y-1 text-[10px]">
                    <div className="flex items-center gap-2 rounded-lg bg-white px-2 py-2 font-medium text-[#384238] shadow-sm">
                      <span className="size-1.5 rounded-sm bg-[#8ca644]" />
                      Projects
                    </div>
                    <div className="flex items-center gap-2 px-2 py-2 text-[#7b8278]">
                      <Circle aria-hidden="true" className="size-3" />
                      My issues
                    </div>
                  </div>
                  <p className="mb-2 mt-7 px-2 text-[8px] font-semibold uppercase tracking-[0.15em] text-[#a0a69a]">
                    Projects
                  </p>
                  <div className="space-y-2 px-2 text-[9px] text-[#72796f]">
                    <div className="flex items-center gap-2">
                      <span className="size-2 rounded-[3px] bg-[#d49d69]" />
                      Atlas Web
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="size-2 rounded-[3px] bg-[#7b9b84]" />
                      Mobile App
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="size-2 rounded-[3px] bg-[#a298bd]" />
                      Design system
                    </div>
                  </div>
                </aside>

                <div className="min-w-0 flex-1 p-3 sm:p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[8px] font-semibold uppercase tracking-[0.15em] text-[#92998e] sm:text-[9px]">
                        Project / Atlas Web
                      </p>
                      <h2 className="mt-1 text-sm font-semibold tracking-[-0.04em] text-[#252b24] sm:text-lg">
                        Product development
                      </h2>
                    </div>
                    <button
                      type="button"
                      aria-label="Add an issue (preview only)"
                      className="flex size-7 items-center justify-center rounded-lg border border-[#202520]/10 bg-white text-[#677064]"
                    >
                      <Plus aria-hidden="true" className="size-3.5" />
                    </button>
                  </div>

                  <div className="mt-4 flex gap-1.5 border-b border-[#202520]/10 text-[9px] text-[#879084] sm:mt-5 sm:gap-4 sm:text-[10px]">
                    <span className="border-b-2 border-[#81973e] px-1 pb-2 font-medium text-[#384238]">
                      Board
                    </span>
                    <span className="px-1 pb-2">Issues</span>
                    <span className="px-1 pb-2">Documents</span>
                    <span className="hidden px-1 pb-2 xs:block">Assistant</span>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-1.5 sm:gap-2">
                    {columns.map((column) => (
                      <div key={column.title} className="min-w-0">
                        <div className="mb-2 flex items-center justify-between gap-1">
                          <span className="truncate text-[7px] font-semibold tracking-[0.06em] text-[#777e74] sm:text-[8px] sm:tracking-[0.1em]">
                            {column.title}
                          </span>
                          <span className="text-[8px] text-[#a0a69a]">
                            {column.count}
                          </span>
                        </div>
                        <div className="space-y-1.5">
                          {column.cards.map((card) => (
                            <div
                              key={card.code}
                              className="rounded-lg border border-[#202520]/8 bg-white p-1.5 shadow-[0_2px_8px_rgba(32,37,32,0.03)] sm:rounded-xl sm:p-2"
                            >
                              <span className={`mb-1.5 block h-1 w-6 rounded-full ${card.tone}`} />
                              <p className="text-[7px] leading-3 text-[#343c33] sm:text-[9px] sm:leading-4">
                                {card.title}
                              </p>
                              <div className="mt-2 flex items-center justify-between">
                                <span className="font-mono text-[6px] text-[#a0a69a] sm:text-[7px]">
                                  {card.code}
                                </span>
                                <span className="flex size-4 items-center justify-center rounded-full bg-[#e4d7ca] text-[6px] font-semibold text-[#5b4b3b] sm:size-[18px] sm:text-[7px]">
                                  JD
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-3 flex items-center justify-between rounded-lg border border-[#202520]/8 bg-white px-2.5 py-2 sm:mt-4 sm:px-3">
                    <div className="flex items-center gap-2">
                      <Sparkles aria-hidden="true" className="size-3.5 text-[#81973e]" />
                      <span className="text-[8px] text-[#626a60] sm:text-[9px]">
                        Ask your project documents
                      </span>
                    </div>
                    <span className="text-[8px] font-medium text-[#81973e]">Try it</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex h-8 items-center justify-between px-2 text-[9px] text-white/60 sm:h-9 sm:px-3">
              <span>One project. All the moving pieces.</span>
              <span className="hidden sm:inline">Live workspace preview</span>
            </div>
          </div>
          <div className="absolute -bottom-5 right-5 hidden items-center gap-2 rounded-full border border-[#202520]/10 bg-white px-3 py-2 text-[10px] font-medium text-[#4b5748] shadow-lg sm:flex">
            <Check aria-hidden="true" className="size-3.5 text-[#81973e]" />
            Issues stay connected to the project
          </div>
        </div>
      </div>
    </section>
  );
}
