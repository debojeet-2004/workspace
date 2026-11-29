
"use client";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { MemberRole } from "./member-types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowDownUp, Filter, Search } from "lucide-react";

export function MembersToolbar({
  search,
  role,
  newestFirst,
  onSearchChange,
  onRoleChange,
  onSortToggle,
  totalMembers,
}: {
  search: string;
  role: MemberRole | "all";
  newestFirst: boolean;
  totalMembers: number;
  onSearchChange: (value: string) => void;
  onRoleChange: (value: MemberRole | "all") => void;
  onSortToggle: () => void;
}) {
  return (
    <div className="flex flex-col gap-4 border-b py-4 lg:flex-row lg:items-center lg:justify-between">

      {/* Left: Team information */}
      <div className="flex shrink-0 items-center gap-3">
        <span className="flex size-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300">
          <span className="text-xs font-bold tracking-tight">TM</span>
        </span>

        <div>
          <h2 className="text-sm font-semibold">Team members</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {totalMembers} people have access to this project.
          </p>
        </div>
      </div>

      {/* Right: Search and filters */}
      <div className="flex w-full flex-col gap-4 sm:flex-row sm:items-center lg:w-auto ">

        {/* Search */}
        <div className="relative min-w-0 flex-1 lg:w-64 lg:flex-none">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />

          <Input
            aria-label="Search members"
            className="h-10 w-full rounded-xl border-border/70 bg-background pl-9 shadow-none"
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search by name or email..."
            value={search}
          />
        </div>

        {/* Filters */}
        <div className="flex shrink-0 items-center gap-2">

          <span className="hidden items-center gap-1.5 text-xs text-muted-foreground xl:flex">
            <Filter className="size-3.5" />
            Filter
          </span>

          <Select
            onValueChange={(value) => {
              if (
                value === "all" ||
                value === "project_manager" ||
                value === "developer" ||
                value === "viewer"
              ) {
                onRoleChange(value);
              }
            }}
            value={role}
          >
            <SelectTrigger
              aria-label="Filter members by role"
              className="h-10 min-w-32 rounded-xl border-border/70 bg-background shadow-none"
            >
              <SelectValue placeholder="Role" />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="all">All roles</SelectItem>
              <SelectItem value="project_manager">Project Manager</SelectItem>
              <SelectItem value="developer">Developer</SelectItem>
              <SelectItem value="viewer">Viewer</SelectItem>
            </SelectContent>
          </Select>

          {/* Sorting */}
          <Button
            aria-label={`Sort by joined date, ${newestFirst ? "newest first" : "oldest first"}`}
            className="h-10 shrink-0 rounded-xl border-border/70 bg-background px-3 text-muted-foreground shadow-none hover:text-foreground"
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
    </div>
  );
}
