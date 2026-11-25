import Link from "next/link";
import { ArrowRight, CircleDashed } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getAllIssues } from "../actions/action";
import {
  CreateIssueButton,
  type IssuePriority,
  type IssueStatus,
  type IssueType,
} from "./create-issue-button";
import type { issuesType } from "../actions/action";

export type ProjectIssue = issuesType;

const columns: Array<{ status: IssueStatus; label: string }> = [
  { status: "cancled", label: "Canceled" },
  { status: "todo", label: "To do" },
  { status: "in_progress", label: "In progress" },
  { status: "review", label: "Review" },
  { status: "completed", label: "Completed" },
];

const priorityStyles: Record<IssuePriority, string> = {
  low: "border-border text-muted-foreground",
  medium: "border-sky-500/20 bg-sky-500/[0.08] text-sky-500",
  high: "border-amber-500/20 bg-amber-500/[0.08] text-amber-500",
  urgent: "border-destructive/20 bg-destructive/[0.08] text-destructive",
};

const issueCardStyles: Record<IssueStatus, string> = {
  cancled: "border-red-500/25 bg-red-500/[0.07] hover:bg-red-500/[0.1]",
  todo: "border-slate-400/25 bg-slate-400/[0.06] hover:bg-slate-400/[0.09]",
  in_progress:
    "border-amber-500/25 bg-amber-500/[0.07] hover:bg-amber-500/[0.1]",
  review:
    "border-violet-500/25 bg-violet-500/[0.07] hover:bg-violet-500/[0.1]",
  completed:
    "border-emerald-500/25 bg-emerald-500/[0.07] hover:bg-emerald-500/[0.1]",
};

const issueTypeStyles: Record<IssueType, string> = {
  bug: "border-rose-500/20 bg-rose-500/[0.09] text-rose-600 dark:text-rose-400",
  feature: "border-sky-500/20 bg-sky-500/[0.09] text-sky-600 dark:text-sky-400",
  improvement:
    "border-violet-500/20 bg-violet-500/[0.09] text-violet-600 dark:text-violet-400",
};

export async function IssueBoard({
  orgId,
  projectId,
}: {
  orgId: string;
  projectId: string;
}) {
  const { data: issues } = await getAllIssues({ orgId, projectId });

  return (
    <section className="rounded-2xl border border-border/70 bg-card shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b border-border/70 px-4 py-4 sm:px-5">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-primary/80">
            Project work
          </p>
          <h2 className="mt-1 text-lg font-semibold tracking-tight">Issues</h2>
        </div>
        <div className="flex items-center gap-2">
          {issues.length > 0 && (
            <CreateIssueButton orgId={orgId} projectId={projectId} />
          )}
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

      {issues.length === 0 ? (
        <div className="flex min-h-72 flex-col items-center justify-center px-5 py-10 text-center">
          <span className="mb-3 flex size-12 items-center justify-center rounded-full border border-border bg-muted/40 text-muted-foreground">
            <CircleDashed className="size-5" />
          </span>
          <p className="text-sm font-medium">No issues found</p>
          <p className="mt-1 max-w-xs text-xs leading-5 text-muted-foreground">
            Create the first issue to start tracking work.
          </p>
          <div className="mt-4">
            <CreateIssueButton
              orgId={orgId}
              projectId={projectId}
              label="Create issue"
            />
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto p-4 sm:p-5">
          <div className="grid min-w-[760px] grid-cols-5 gap-3">
            {columns.map((column) => {
              const columnIssues = issues.filter(
                (issue) => issue.status === column.status,
              );
              const visibleIssues = columnIssues.slice(0, 3);

              return (
                <div
                  key={column.status}
                  className="min-h-64 rounded-xl border border-border/70 bg-muted/20 p-2.5"
                >
                  <div className="mb-2 flex items-center justify-between px-1">
                    <h3 className="text-xs font-semibold">
                      {column.label}
                    </h3>
                    <span className="text-xs text-muted-foreground">
                      {columnIssues.length}
                    </span>
                  </div>

                  <div className="flex flex-col gap-2">
                    {visibleIssues.map((issue) => (
                      <article
                        key={issue.id}
                        className={`rounded-lg border p-3 shadow-sm transition-colors ${issueCardStyles[issue.status]}`}
                      >
                        <p className="line-clamp-2 text-sm font-medium">
                          {issue.title}
                        </p>
                        <div className="mt-3 flex items-center justify-between gap-2">
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-medium capitalize ${issueTypeStyles[issue.type]}`}
                          >
                            {issue.type}
                          </span>
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${priorityStyles[issue.priority]}`}
                          >
                            {issue.priority}
                          </span>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
