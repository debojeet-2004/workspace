import { Sparkles } from "lucide-react";

const quotes = [
  "Turn your ideas into focused, well-managed work.",
  "Great things happen when good teams work together.",
  "Stay focused, keep building, and make progress every day.",
  "Small steps today lead to remarkable results tomorrow.",
  "Plan smarter, collaborate better, and build faster.",
  "Every great product starts with a well-organized plan.",
  "Make progress visible and turn goals into achievements.",
  "Good teamwork turns ambitious ideas into reality.",
  "Focus on what matters. Let the rest fall into place.",
  "Build with purpose, collaborate with passion.",
  "Your next big achievement starts with today's progress.",
  "Organize your work, empower your team, and achieve more.",
  "Consistency beats perfection. Keep moving forward.",
  "Great projects are built one task at a time.",
  "Dream big, plan smart, and execute together.",
];

export function WelcomeSection({
  quote,
  name = "there",
}: {
  quote?: string;
  name?: string;
}) {
  const displayName = name.trim() || "there";

  const quoteIndex =
    displayName
      .split("")
      .reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % quotes.length;
  const displayQuote = quote ?? quotes[quoteIndex];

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
            {displayQuote}
          </p>
        </div>
      </div>
    </section>
  );
}
