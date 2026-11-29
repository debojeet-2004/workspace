"use client";

import { ArrowDownUp, ListFilter, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { IssuePriority, IssueType } from "./issue-types";

export function IssueFilters({
  search,
  type,
  priority,
  newestFirst,
  onSearchChange,
  onTypeChange,
  onPriorityChange,
  onSortToggle,
}: {
  search: string;
  type: IssueType | "all";
  priority: IssuePriority | "all";
  newestFirst: boolean;
  onSearchChange: (value: string) => void;
  onTypeChange: (value: IssueType | "all") => void;
  onPriorityChange: (value: IssuePriority | "all") => void;
  onSortToggle: () => void;
}) {
  return (
    <div className="flex flex-col gap-3 py-4 lg:flex-row lg:items-center lg:justify-between">
      <label className="relative block w-full lg:max-w-sm">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          aria-label="Search issues"
          className="h-10 rounded-xl border-border/70 bg-background pl-9 shadow-none placeholder:text-muted-foreground/80"
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search issues, people, or ID..."
          value={search}
        />
      </label>

      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 hidden items-center gap-1.5 text-xs text-muted-foreground xl:flex">
          <ListFilter className="size-3.5" />
          Filter
        </span>
        <Select
          onValueChange={(value) => {
            if (
              value === "all" ||
              value === "bug" ||
              value === "feature" ||
              value === "improvement"
            ) {
              onTypeChange(value);
            }
          }}
          value={type}
        >
          <SelectTrigger
            aria-label="Filter by issue type"
            className="h-10 min-w-32 rounded-xl border-border/70 bg-background shadow-none"
          >
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All types</SelectItem>
            <SelectItem value="bug">Bug</SelectItem>
            <SelectItem value="feature">Feature</SelectItem>
            <SelectItem value="improvement">Improvement</SelectItem>
          </SelectContent>
        </Select>

        <Select
          onValueChange={(value) => {
            if (
              value === "all" ||
              value === "low" ||
              value === "medium" ||
              value === "high" ||
              value === "urgent"
            ) {
              onPriorityChange(value);
            }
          }}
          value={priority}
        >
          <SelectTrigger
            aria-label="Filter by priority"
            className="h-10 min-w-36 rounded-xl border-border/70 bg-background shadow-none"
          >
            <SelectValue placeholder="Priority" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All priorities</SelectItem>
            <SelectItem value="urgent">Urgent</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="low">Low</SelectItem>
          </SelectContent>
        </Select>

        <Button
          aria-label={`Sort by date, ${newestFirst ? "newest first" : "oldest first"}`}
          className="h-10 rounded-xl border-border/70 bg-background px-3 text-muted-foreground shadow-none hover:text-foreground"
          onClick={onSortToggle}
          variant="outline"
        >
          <ArrowDownUp className="size-4" />
          <span className="hidden sm:inline">
            {newestFirst ? "Newest first" : "Oldest first"}
          </span>
        </Button>
      </div>
    </div>
  );
}
