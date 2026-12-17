import { getAllIssues, type issuesType } from "../../actions/action";
import { IssueBoardClient } from "./issue-board-client";

export type ProjectIssue = issuesType;

export async function IssueBoard({
  orgId,
  projectId,
}: {
  orgId: string;
  projectId: string;
}) {
  const res = await getAllIssues({ orgId, projectId, includeMeta: false });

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

  return (
    <IssueBoardClient
      orgId={orgId}
      projectId={projectId}
      initialIssues={res.data}
    />
  );
}
