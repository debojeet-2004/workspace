"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CircleDashed } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { issuesType } from "../../actions/action";
import {
  CreateIssueButton,
  type CreatedIssuePayload,
  type IssueStatus,
} from "./create-issue-button";
import { IssueColumn } from "./issue-column";

const columns: Array<{ status: IssueStatus; label: string }> = [
  { status: "cancled", label: "Canceled" },
  { status: "todo", label: "To do" },
  { status: "in_progress", label: "In progress" },
  { status: "review", label: "Review" },
  { status: "completed", label: "Completed" },
];

export function IssueBoardClient({
  orgId,
  projectId,
  initialIssues,
}: {
  orgId: string;
  projectId: string;
  initialIssues: issuesType[];
}) {
  const router = useRouter();
  const [createdIssues, setCreatedIssues] = React.useState<issuesType[]>([]);

  const issues = React.useMemo(() => {
    if (createdIssues.length === 0) return initialIssues;
    const existingIds = new Set(initialIssues.map((issue) => issue.id));
    const pending = createdIssues.filter(
      (issue) => !existingIds.has(issue.id),
    );
    return pending.length > 0 ? [...pending, ...initialIssues] : initialIssues;
  }, [createdIssues, initialIssues]);

  const handleCreated = React.useCallback(
    (created: CreatedIssuePayload) => {
      setCreatedIssues((current) => [created, ...current]);
      React.startTransition(() => {
        router.refresh();
      });
    },
    [router],
  );

  const issuesByStatus = React.useMemo(
    () =>
      issues.reduce<Record<IssueStatus, issuesType[]>>(
        (acc, issue) => {
          acc[issue.status].push(issue);
          return acc;
        },
        {
          cancled: [],
          todo: [],
          in_progress: [],
          review: [],
          completed: [],
        },
      ),
    [issues],
  );

  return (
    <section className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-border/70 px-4 py-4 sm:px-5">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-primary/80">
            Project work
          </p>

          <h2 className="mt-1 text-lg font-semibold tracking-tight">Issues</h2>

          <p className="mt-0.5 text-xs text-muted-foreground">
            {issues.length} {issues.length === 1 ? "issue" : "issues"} in total
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <CreateIssueButton
            orgId={orgId}
            projectId={projectId}
            revalidate="project"
            onCreated={handleCreated}
          />

          <Button
            render={<Link href={`/projects/${projectId}/issues`} />}
            variant="ghost"
            size="sm"
            className="rounded-xl"
          >
            See all
            <ArrowRight className="size-3.5" />
          </Button>
        </div>
      </div>

      {/* Empty board */}
      {issues.length === 0 ? (
        <div className="flex min-h-72 flex-col items-center justify-center px-5 py-10 text-center">
          <span className="mb-3 flex size-12 items-center justify-center rounded-full border border-border bg-muted/40 text-muted-foreground">
            <CircleDashed className="size-5" />
          </span>

          <p className="text-sm font-medium">No issues found</p>

          <p className="mt-1 max-w-xs text-xs leading-5 text-muted-foreground">
            Create your first issue to start tracking project work.
          </p>
        </div>
      ) : (
        /* Board */
        <div className="overflow-x-auto p-4 sm:p-5">
          <div className="grid min-w-[1100px] grid-cols-5 gap-3">
            {columns.map((column) => (
              <IssueColumn
                key={column.status}
                status={column.status}
                label={column.label}
                issues={issuesByStatus[column.status]}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
