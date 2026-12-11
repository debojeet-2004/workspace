import Link from "next/link";
import { ArrowRight, CircleDashed } from "lucide-react";

import { Button } from "@/components/ui/button";
import { getAllIssues, type issuesType } from "../../actions/action";
import { CreateIssueButton, type IssueStatus } from "./create-issue-button";
import { IssueColumn } from "./issue-column";

export type ProjectIssue = issuesType;

const columns: Array<{ status: IssueStatus; label: string }> = [
  { status: "cancled", label: "Canceled" },
  { status: "todo", label: "To do" },
  { status: "in_progress", label: "In progress" },
  { status: "review", label: "Review" },
  { status: "completed", label: "Completed" },
];

export async function IssueBoard({
  orgId,
  projectId,
}: {
  orgId: string;
  projectId: string;
}) {
  const res = await getAllIssues({ orgId, projectId });

  if (!res.success) {
    console.error("Failed to fetch project issues:", res.errormessage);

    return (
      <section className="rounded-2xl border border-border bg-card p-8 text-center">
        <p className="text-sm font-medium">Unable to load issues</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Please try again later.
        </p>
      </section>
    );
  }

  const issues = res.data;

  // Group issues once instead of filtering for every column.
  const issuesByStatus = issues.reduce<Record<IssueStatus, ProjectIssue[]>>(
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
