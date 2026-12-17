"use client";

import { UsersRound } from "lucide-react";
import { InviteMember } from "./invite-member";

type MembersHeadingProps = {
  orgId: string;
  projectId: string;
};

export function MembersHeading({ orgId, projectId }: MembersHeadingProps) {
  return (
    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div className="flex items-start gap-5 ">
        <span className=" flex size-16 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-700 ring-1 ring-indigo-100 dark:bg-indigo-950/50 dark:text-indigo-300 dark:ring-indigo-900">
          <UsersRound className="size-8" />
        </span>
        <div className="">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Project workspace
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-[28px]">
            Project members
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage who has access and what they can do.
          </p>
        </div>
      </div>

      <InviteMember orgId={orgId} projectId={projectId} />
    </header>
  );
}
