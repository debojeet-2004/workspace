import { ArrowUpRight, FileText, MessageSquareText, Sparkles } from "lucide-react";

const sourceDocs = [
  { title: "Architecture overview.pdf", page: "p. 08" },
  { title: "API conventions.pdf", page: "p. 12" },
];

export default function AiShowcase() {
  return (
    <section
      id="assistant"
      className="scroll-mt-20 bg-[#202520] px-5 py-20 text-[#f6f7ef] sm:px-8 sm:py-28"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[0.82fr_1.18fr] lg:gap-20">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-white/65">
            <Sparkles aria-hidden="true" className="size-3.5 text-[#d8f36a]" />
            Project-aware AI
          </div>
          <h2 className="mt-6 max-w-xl font-serif text-4xl leading-[1.05] tracking-[-0.06em] sm:text-5xl">
            Ask the project.
            <br />
            Not another tab.
          </h2>
          <p className="mt-5 max-w-md text-sm leading-6 text-white/60">
            Workspace AI can search the PDFs in your project and bring the
            relevant details into the conversation - so answers start with your
            team&apos;s own documentation.
          </p>

          <div className="mt-8 space-y-4 border-t border-white/15 pt-5">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-white/10">
                <FileText aria-hidden="true" className="size-3.5 text-[#d8f36a]" />
              </span>
              <div>
                <p className="text-xs font-medium text-white/90">
                  Answers grounded in project PDFs
                </p>
                <p className="mt-1 text-[11px] leading-5 text-white/45">
                  Relevant passages are retrieved from the documents attached to
                  that project.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-white/10">
                <MessageSquareText aria-hidden="true" className="size-3.5 text-[#d8f36a]" />
              </span>
              <div>
                <p className="text-xs font-medium text-white/90">
                  Conversations keep their context
                </p>
                <p className="mt-1 text-[11px] leading-5 text-white/45">
                  Continue asking follow-ups without starting from scratch.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative">
          <div className="absolute -left-7 top-1/4 hidden h-40 w-40 rounded-full border border-[#d8f36a]/15 lg:block" />
          <div className="relative overflow-hidden rounded-[22px] border border-white/15 bg-[#293029] shadow-[0_35px_80px_-40px_rgba(0,0,0,0.8)]">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3.5 sm:px-5">
              <div className="flex items-center gap-2.5">
                <span className="flex size-8 items-center justify-center rounded-xl bg-[#d8f36a] text-[#202520]">
                  <Sparkles aria-hidden="true" className="size-4" />
                </span>
                <div>
                  <p className="text-xs font-medium text-white/90">
                    Atlas project assistant
                  </p>
                  <p className="mt-0.5 text-[9px] text-white/40">
                    Grounded in project documents
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-white/15 px-2.5 py-1 text-[9px] text-white/50">
                New conversation
              </span>
            </div>

            <div className="space-y-5 px-4 py-5 sm:px-6 sm:py-7">
              <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-[#d8f36a] px-4 py-3 text-xs leading-5 text-[#263021]">
                How should the API handle a request with an expired token?
              </div>

              <div className="flex max-w-[94%] items-start gap-2.5">
                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-lg bg-white/10">
                  <Sparkles aria-hidden="true" className="size-3 text-[#d8f36a]" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs leading-6 text-white/80">
                    The API conventions document says expired tokens should
                    return a <code className="rounded bg-white/10 px-1 py-0.5 font-mono text-[10px] text-[#d8f36a]">401</code> response. The client can then request a new
                    token before retrying.
                  </p>
                  <div className="mt-3 space-y-2 border-l border-white/15 pl-3">
                    {sourceDocs.map((doc) => (
                      <div
                        key={doc.title}
                        className="flex items-center gap-2 text-[9px] text-white/45"
                      >
                        <FileText aria-hidden="true" className="size-3 text-[#d8f36a]/80" />
                        <span className="truncate">{doc.title}</span>
                        <span className="ml-auto shrink-0">{doc.page}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 border-t border-white/10 pt-4">
                <span className="flex h-10 min-w-0 flex-1 items-center rounded-xl border border-white/10 bg-[#202520]/50 px-3 text-[10px] text-white/35">
                  Ask a follow-up about this project...
                </span>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#d8f36a] text-[#202520]">
                  <ArrowUpRight aria-hidden="true" className="size-4" />
                </span>
              </div>
              <p className="text-center text-[9px] text-white/30">
                Example interface with illustrative content
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
