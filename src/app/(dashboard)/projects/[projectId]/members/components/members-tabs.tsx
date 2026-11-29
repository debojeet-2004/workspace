"use client";

import { Button } from "@/components/ui/button";
import type { MemberTab } from "./member-types";

export function MembersTabs({
  activeTab,
  memberCount,
  onChange,
}: {
  activeTab: MemberTab;
  memberCount: number;
  onChange: (tab: MemberTab) => void;
}) {
  const tabs: { value: MemberTab; label: string }[] = [
    { value: "members", label: "Members" },
    { value: "activity", label: "Activity" },
  ];

  return (
    <div
      aria-label="Project member sections"
      className="flex items-center gap-1 border-b border-border/70"
      role="tablist"
    >
      {tabs.map((tab) => {
        const active = activeTab === tab.value;

        return (
          <Button
            aria-selected={active}
            className={`relative h-11 rounded-none px-4 text-xs font-medium after:absolute after:inset-x-4 after:-bottom-px after:h-0.5 after:rounded-full after:transition-colors ${
              active
                ? "bg-transparent text-foreground after:bg-indigo-600 hover:bg-transparent dark:after:bg-indigo-400"
                : "bg-transparent text-muted-foreground after:bg-transparent hover:bg-muted/60 hover:text-foreground"
            }`}
            key={tab.value}
            onClick={() => onChange(tab.value)}
            role="tab"
            size="sm"
            variant="ghost"
          >
            {tab.label}
            {tab.value === "members" && (
              <span
                className={`ml-1 rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
                  active
                    ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {memberCount}
              </span>
            )}
          </Button>
        );
      })}
    </div>
  );
}
