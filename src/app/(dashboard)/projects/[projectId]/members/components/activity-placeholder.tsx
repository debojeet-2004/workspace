"use client";

import { Construction } from "lucide-react";

export function ActivityPlaceholder() {
  return (
    <section
      aria-label="Project activity"
      className="flex min-h-[360px] flex-col items-center justify-center rounded-2xl border border-dashed border-border/80 bg-card/40 px-6 text-center"
    >
      <span className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
        <Construction className="size-5" />
      </span>
      <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-amber-700 dark:bg-amber-950/50 dark:text-amber-300">
        In progress
      </span>
      <h2 className="mt-3 text-base font-semibold tracking-tight">
        Activity is a work in progress
      </h2>
      <p className="mt-1 max-w-sm text-sm leading-6 text-muted-foreground">
        The project activity timeline will appear here in a future update.
      </p>
    </section>
  );
}
