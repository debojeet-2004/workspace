import type { ProjectIssue } from "./issue-board";
import type { IssueStatus } from "./create-issue-button";
import { IssueCard } from "./issue-card";

type IssueColumnProps = {
  status: IssueStatus;
  label: string;
  issues: ProjectIssue[];
};

export function IssueColumn({ status, label, issues }: IssueColumnProps) {
  const visibleIssues = issues.slice(0, 3);

  return (
    <div className="flex min-h-64 flex-col rounded-xl border border-border/70 bg-muted/20 p-2.5">
      {/* Column header */}
      <div className="mb-3 flex items-center justify-between px-1">
        <h3 className="text-xs font-semibold">{label}</h3>

        <span className="rounded-md bg-muted px-2 py-0.5 text-xs tabular-nums text-muted-foreground">
          {issues.length}
        </span>
      </div>

      {/* Issues */}
      <div className="flex flex-1 flex-col gap-2">
        {visibleIssues.length > 0 ? (
          visibleIssues.map((issue) => (
            <IssueCard key={issue.id} issue={issue} />
          ))
        ) : (
          <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-border/70 py-8">
            <p className="text-xs text-muted-foreground">No issues here</p>
          </div>
        )}
      </div>

      {/* More issues indicator */}
      {issues.length > 3 && (
        <p className="mt-3 px-1 text-center text-xs text-muted-foreground">
          +{issues.length - 3} more issues
        </p>
      )}
    </div>
  );
}
