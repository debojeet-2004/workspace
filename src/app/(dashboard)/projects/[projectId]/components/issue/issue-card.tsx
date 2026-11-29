import type { IssuePriority, IssueType } from "./create-issue-button";

import type { ProjectIssue } from "./issue-board";

const priorityStyles: Record<IssuePriority, string> = {
  low: "border-border text-muted-foreground",
  medium: "border-sky-500/20 bg-sky-500/[0.08] text-sky-500",
  high: "border-amber-500/20 bg-amber-500/[0.08] text-amber-500",
  urgent: "border-destructive/20 bg-destructive/[0.08] text-destructive",
};

const issueTypeStyles: Record<IssueType, string> = {
  bug: "border-rose-500/20 bg-rose-500/[0.09] text-rose-600 dark:text-rose-400",
  feature: "border-sky-500/20 bg-sky-500/[0.09] text-sky-600 dark:text-sky-400",
  improvement:
    "border-violet-500/20 bg-violet-500/[0.09] text-violet-600 dark:text-violet-400",
};

export function IssueCard({ issue }: { issue: ProjectIssue }) {
  return (
    <article className="rounded-lg border border-border/70 bg-card p-3 shadow-sm transition-colors hover:border-primary/30 hover:shadow-md">
      <p className="line-clamp-2 text-sm font-medium leading-5">
        {issue.title}
      </p>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <span
          className={`rounded-full border px-2 py-0.5 text-[10px] font-medium capitalize ${issueTypeStyles[issue.type]}`}
        >
          {issue.type}
        </span>

        <span
          className={`rounded-full border px-2 py-0.5 text-[10px] font-medium capitalize ${priorityStyles[issue.priority]}`}
        >
          {issue.priority}
        </span>
      </div>
    </article>
  );
}
