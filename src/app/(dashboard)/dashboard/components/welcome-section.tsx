import { Sparkles } from "lucide-react";

export function WelcomeSection({
  quote = "Turn your ideas into focused, well-managed work.",
  name = "there",
}: {
  quote?: string;
  name?: string;
}) {
  const displayName = name.trim() || "there";

  return (
    <section className="relative isolate overflow-hidden rounded-2xl border border-border/70 bg-card px-5 py-5 shadow-sm sm:px-6 sm:py-6">
      <div
        aria-hidden="true"
        className="absolute -right-16 -top-24 size-52 rounded-full bg-primary/[0.07] blur-3xl"
      />
      <div className="relative flex items-start gap-4">
        <span className="hidden size-11 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-primary/[0.06] text-primary sm:flex">
          <Sparkles className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-primary/80">
            Workspace overview
          </p>
          <h1 className="mt-1 truncate text-xl font-semibold tracking-tight sm:text-2xl">
            Welcome back, {displayName}
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
            {quote}
          </p>
        </div>
      </div>
    </section>
  );
}
