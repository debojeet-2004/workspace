"use client";

import { Button } from "@/components/ui/button";
import type { IssueStatusTab } from "./issue-types";

const tabs: { value: IssueStatusTab; label: string }[] = [
  { value: "all", label: "All issues" },
  { value: "open", label: "Open" },
  { value: "in_progress", label: "In progress" },
  { value: "review", label: "In review" },
  { value: "completed", label: "Completed" },
];

export function IssueStatusTabs({
  counts,
  activeTab,
  onChange,
}: {
  counts: Record<IssueStatusTab, number>;
  activeTab: IssueStatusTab;
  onChange: (tab: IssueStatusTab) => void;
}) {
  return (
    <div
      aria-label="Filter issues by status"
      className="flex min-w-max items-center gap-1 border-b border-border/70"
      role="tablist"
    >
      {tabs.map((tab) => {
        const active = activeTab === tab.value;

        return (
          <Button
            key={tab.value}
            aria-selected={active}
            className={`relative h-10 rounded-none px-3 text-xs font-medium after:absolute after:inset-x-3 after:-bottom-px after:h-0.5 after:rounded-full after:transition-colors ${
              active
                ? "bg-transparent text-foreground after:bg-foreground hover:bg-transparent"
                : "bg-transparent text-muted-foreground after:bg-transparent hover:bg-muted/60 hover:text-foreground"
            }`}
            onClick={() => onChange(tab.value)}
            role="tab"
            size="sm"
            variant="ghost"
          >
            {tab.label}
            <span
              className={`ml-1 rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
                active
                  ? "bg-foreground/10 text-foreground"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {counts[tab.value]}
            </span>
          </Button>
        );
      })}
    </div>
  );
}
