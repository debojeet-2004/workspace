import {
  ArrowUpRight,
  Check,
  Circle,
  Command,
  MoreHorizontal,
  Search,
  Sparkles,
} from "lucide-react";

const boardColumns = [
  {
    name: "TO DO",
    count: "03",
    issues: [
      { key: "AT-24", title: "Refine onboarding flow", label: "Design" },
    ],
  },
  {
    name: "IN PROGRESS",
    count: "02",
    issues: [
      { key: "AT-18", title: "Project overview", label: "Frontend" },
    ],
  },
  {
    name: "IN REVIEW",
    count: "01",
    issues: [{ key: "AT-16", title: "Role permissions", label: "Backend" }],
  },
];

const avatarColors = [
  "bg-[#c6a889] text-[#32281f]",
  "bg-[#9eb0a0] text-[#1f2c23]",
  "bg-[#b2a7c7] text-[#2c243a]",
];

export default function LoginVisual() {
  return (
    <aside
      aria-label="Workspace product preview"
      className="relative hidden min-h-svh flex-col justify-between overflow-hidden border-l border-white/[0.07] px-6 py-5 lg:flex lg:h-svh lg:min-h-0 xl:px-10 2xl:px-14"
      style={{
        backgroundImage:
          "radial-gradient(ellipse at 68% 12%, rgba(114, 139, 75, 0.17), transparent 38%), linear-gradient(145deg, #151915 0%, #0d100d 58%, #101310 100%)",
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.12]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,.07) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.07) 1px, transparent 1px)",
          backgroundSize: "52px 52px",
          maskImage:
            "linear-gradient(to bottom, black 0%, transparent 62%)",
        }}
      />

      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.16em] text-white/45">
          <span className="size-1.5 rounded-full bg-[#d8f36a]" />
          A workspace built for makers
        </div>
        <span className="font-mono text-[9px] text-white/30">01 / 03</span>
      </div>

      <div className="relative z-10 mx-auto my-4 flex w-full max-w-[880px] flex-1 flex-col justify-center">
        <div className="overflow-hidden rounded-[18px] border border-white/[0.12] bg-[#151915]/95 shadow-[0_35px_90px_-40px_rgba(0,0,0,0.9)]">
          <div className="flex h-11 items-center justify-between border-b border-white/[0.08] px-3.5 sm:px-4">
            <div className="flex items-center gap-2.5">
              <span className="flex size-6 items-center justify-center rounded-md bg-[#d8f36a] text-[#202520]">
                <Command aria-hidden="true" className="size-3.5" />
              </span>
              <span className="text-[10px] font-medium text-white/80">
                workspace
              </span>
              <span className="text-white/20">/</span>
              <span className="text-[10px] text-white/45">Atlas Platform</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="hidden items-center gap-1.5 rounded-md border border-white/10 px-2 py-1 text-[9px] text-white/35 sm:flex">
                <Search aria-hidden="true" className="size-3" />
                Search
              </span>
              <div className="flex -space-x-1.5">
                {avatarColors.map((color, index) => (
                  <span
                    key={color}
                    className={`flex size-5 items-center justify-center rounded-full border border-[#151915] text-[7px] font-semibold ${color}`}
                  >
                    {["JD", "ML", "AK"][index]}
                  </span>
                ))}
              </div>
              <MoreHorizontal
                aria-hidden="true"
                className="size-4 text-white/40"
              />
            </div>
          </div>

          <div className="flex min-h-[270px]">
            <nav
              aria-label="Preview project navigation"
              className="hidden w-[138px] shrink-0 border-r border-white/[0.07] bg-white/[0.015] p-3 xl:block"
            >
              <p className="px-2 pb-2 text-[8px] font-semibold uppercase tracking-[0.14em] text-white/30">
                Workspace
              </p>
              <div className="space-y-1">
                <div className="flex items-center gap-2 rounded-lg bg-white/[0.08] px-2 py-2 text-[9px] text-white/80">
                  <Circle aria-hidden="true" className="size-3 text-[#d8f36a]" />
                  Projects
                </div>
                <div className="flex items-center gap-2 px-2 py-2 text-[9px] text-white/40">
                  <Check aria-hidden="true" className="size-3" />
                  My issues
                </div>
              </div>
              <p className="mb-2 mt-7 px-2 text-[8px] font-semibold uppercase tracking-[0.14em] text-white/30">
                Projects
              </p>
              <div className="space-y-3 px-2 text-[9px] text-white/45">
                <div className="flex items-center gap-2">
                  <span className="size-2 rounded-[3px] bg-[#d8f36a]" />
                  Atlas Platform
                </div>
                <div className="flex items-center gap-2">
                  <span className="size-2 rounded-[3px] bg-[#8ca99a]" />
                  Mobile App
                </div>
                <div className="flex items-center gap-2">
                  <span className="size-2 rounded-[3px] bg-[#b49c82]" />
                  Design System
                </div>
              </div>
            </nav>

            <div className="min-w-0 flex-1 p-3.5 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[8px] font-semibold uppercase tracking-[0.15em] text-white/35">
                    PROJECT / ENGINEERING
                  </p>
                  <h2 className="mt-1.5 text-base font-semibold tracking-[-0.03em] text-white/90">
                    Atlas Platform
                  </h2>
                  <p className="mt-1 text-[9px] text-white/40">
                    Build, ship, and keep the details connected.
                  </p>
                </div>
                <span className="hidden rounded-lg border border-white/10 px-2.5 py-1.5 text-[9px] text-white/50 sm:inline-flex">
                  Updated just now
                </span>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2">
                {[
                  { label: "Open issues", value: "18", delta: "Across 4 statuses" },
                  { label: "In progress", value: "06", delta: "2 ready for review" },
                  { label: "Documents", value: "12", delta: "Project knowledge" },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="min-w-0 border-t border-white/[0.12] pt-2.5"
                  >
                    <p className="truncate text-[8px] text-white/40">{stat.label}</p>
                    <p className="mt-1 text-lg font-medium tracking-[-0.04em] text-white/90">
                      {stat.value}
                    </p>
                    <p className="hidden truncate text-[8px] text-white/30 sm:block">
                      {stat.delta}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex items-center justify-between border-b border-white/[0.08] pb-2">
                <div>
                  <p className="text-[10px] font-medium text-white/80">
                    Issue board
                  </p>
                  <p className="mt-0.5 text-[8px] text-white/35">
                    Sprint 08 / 14 issues
                  </p>
                </div>
                <span className="text-[8px] text-white/35">Filter by status</span>
              </div>

              <div className="mt-2 grid grid-cols-3 gap-2 sm:gap-3">
                {boardColumns.map((column, columnIndex) => (
                  <div key={column.name} className="min-w-0">
                    <div className="mb-2 flex items-center justify-between gap-1">
                      <span className="truncate text-[7px] font-semibold tracking-[0.09em] text-white/50 sm:text-[8px]">
                        {column.name}
                      </span>
                      <span className="text-[8px] text-white/30">
                        {column.count}
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      {column.issues.map((issue) => (
                        <article
                          key={issue.key}
                          className="rounded-lg border border-white/[0.09] bg-[#1b201b] p-2"
                        >
                          <div
                            className={`mb-2 h-1 w-6 rounded-full ${
                              columnIndex === 0
                                ? "bg-[#b49c82]"
                                : columnIndex === 1
                                  ? "bg-[#d8f36a]/75"
                                  : "bg-[#8ca99a]"
                            }`}
                          />
                          <p className="line-clamp-2 min-h-7 text-[8px] leading-3.5 text-white/75 sm:text-[9px]">
                            {issue.title}
                          </p>
                          <div className="mt-2 flex items-center justify-between gap-1">
                            <span className="truncate font-mono text-[7px] text-white/30">
                              {issue.key}
                            </span>
                            <span className="truncate rounded bg-white/[0.06] px-1 py-0.5 text-[7px] text-white/40">
                              {issue.label}
                            </span>
                          </div>
                        </article>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex items-center gap-2 border-t border-white/[0.08] pt-2.5">
                <Sparkles
                  aria-hidden="true"
                  className="size-3.5 shrink-0 text-[#d8f36a]"
                />
                <p className="min-w-0 flex-1 truncate text-[8px] text-white/50 sm:text-[9px]">
                  Ask a question about your project documents
                </p>
                <ArrowUpRight
                  aria-hidden="true"
                  className="size-3.5 shrink-0 text-white/40"
                />
              </div>
            </div>
          </div>

          <div className="flex h-8 items-center justify-between border-t border-white/[0.07] px-3 text-[8px] text-white/30">
            <span>ISSUES / 14 ACTIVE</span>
            <span className="flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-[#d8f36a]" />
              Project space
            </span>
          </div>
        </div>

      </div>

      <div className="relative z-10 mt-auto border-t border-white/[0.08] pt-5 sm:pt-6">
        <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-[#c2d58a]">
          Plan clearly. Build confidently.
        </p>
        <h2 className="mt-2 max-w-2xl font-serif text-[clamp(1.7rem,3.2vw,2.7rem)] leading-[1.05] tracking-[-0.055em] text-white/90">
          Your team&apos;s workspace.
          <br />
          <span className="text-white/55">Powered by intelligence.</span>
        </h2>
        <p className="mt-2 max-w-xl text-xs leading-5 text-white/45 sm:text-sm">
          Keep project plans, issues, and document-based answers close to the
          people building the product.
        </p>
      </div>
    </aside>
  );
}
