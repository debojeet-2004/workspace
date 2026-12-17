"use client";

import * as React from "react";
import {
  ArrowDown,
  ArrowUp,
  Bug,
  CalendarDays,
  Check,
  ChevronsUp,
  Circle,
  CircleCheck,
  CircleDashed,
  Equal,
  Eye,
  Lightbulb,
  MoreHorizontal,
  Sparkles,
  Ticket,
  Trash2,
  X,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import type {
  IssueListItem,
  IssuePriority,
  IssuePerson,
  IssueStatus,
  IssueType,
} from "./issue-types";

const typeStyles: Record<IssueType, string> = {
  bug: "bg-rose-50 text-rose-700 ring-rose-200/80 dark:bg-rose-950/40 dark:text-rose-300 dark:ring-rose-900",
  feature:
    "bg-sky-50 text-sky-700 ring-sky-200/80 dark:bg-sky-950/40 dark:text-sky-300 dark:ring-sky-900",
  improvement:
    "bg-emerald-50 text-emerald-700 ring-emerald-200/80 dark:bg-emerald-950/40 dark:text-emerald-300 dark:ring-emerald-900",
};

const priorityStyles: Record<IssuePriority, string> = {
  urgent:
    "bg-rose-50 text-rose-700 ring-rose-200/80 dark:bg-rose-950/40 dark:text-rose-300 dark:ring-rose-900",
  high: "bg-orange-50 text-orange-700 ring-orange-200/80 dark:bg-orange-950/40 dark:text-orange-300 dark:ring-orange-900",
  medium:
    "bg-amber-50 text-amber-700 ring-amber-200/80 dark:bg-amber-950/40 dark:text-amber-300 dark:ring-amber-900",
  low: "bg-teal-50 text-teal-700 ring-teal-200/80 dark:bg-teal-950/40 dark:text-teal-300 dark:ring-teal-900",
};

const statusStyles: Record<IssueStatus, string> = {
  cancled: "bg-muted text-muted-foreground ring-border dark:bg-muted/70",
  todo: "bg-muted text-muted-foreground ring-border dark:bg-muted/70",
  in_progress:
    "bg-sky-50 text-sky-700 ring-sky-200/80 dark:bg-sky-950/40 dark:text-sky-300 dark:ring-sky-900",
  review:
    "bg-amber-50 text-amber-700 ring-amber-200/80 dark:bg-amber-950/40 dark:text-amber-300 dark:ring-amber-900",
  completed:
    "bg-emerald-50 text-emerald-700 ring-emerald-200/80 dark:bg-emerald-950/40 dark:text-emerald-300 dark:ring-emerald-900",
};

const typeLabels: Record<IssueType, string> = {
  bug: "Bug",
  feature: "Feature",
  improvement: "Improvement",
};

const statusLabels: Record<IssueStatus, string> = {
  cancled: "Canceled",
  todo: "Open",
  in_progress: "In progress",
  review: "In review",
  completed: "Completed",
};

const TypeIcon: Record<IssueType, typeof Bug> = {
  bug: Bug,
  feature: Sparkles,
  improvement: Lightbulb,
};

const StatusIcon: Record<IssueStatus, typeof Circle> = {
  cancled: X,
  todo: Circle,
  in_progress: CircleDashed,
  review: Eye,
  completed: CircleCheck,
};

function formatDeadline(deadline: string | null) {
  if (!deadline) return "No deadline";

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
  }).format(new Date(`${deadline}T12:00:00`));
}

function IssueTypeBadge({ type }: { type: IssueType }) {
  const Icon = TypeIcon[type];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ring-1 ring-inset ${typeStyles[type]}`}
    >
      <Icon className="size-3" />
      {typeLabels[type]}
    </span>
  );
}

function IssueStatusBadge({ status }: { status: IssueStatus }) {
  const Icon = StatusIcon[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ring-1 ring-inset ${statusStyles[status]}`}
    >
      {status === "completed" ? (
        <Check className="size-3" />
      ) : (
        <Icon className="size-3" />
      )}
      {statusLabels[status]}
    </span>
  );
}

function IssuePriorityBadge({ priority }: { priority: IssuePriority }) {
  const Icon =
    priority === "urgent"
      ? ChevronsUp
      : priority === "high"
        ? ArrowUp
        : priority === "medium"
          ? Equal
          : ArrowDown;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium capitalize ring-1 ring-inset ${priorityStyles[priority]}`}
    >
      <Icon className="size-3" />
      {priority}
    </span>
  );
}

function PersonAvatar({
  person,
  size = "sm",
}: {
  person: IssuePerson;
  size?: "sm" | "default";
}) {
  return (
    <Avatar
      aria-label={person.name}
      className={`${person.color} ring-2 ring-background`}
      size={size}
    >
      {person.avatarUrl && <AvatarImage src={person.avatarUrl} />}
      <AvatarFallback className={`${person.color} text-[10px] font-semibold`}>
        {person.initials}
      </AvatarFallback>
    </Avatar>
  );
}

export function IssueTable({
  canDelete,
  issues,
  onOpenIssue,
  onDeleteIssue,
  loading = false,
}: {
  canDelete: boolean;
  issues: IssueListItem[];
  onOpenIssue: (issue: IssueListItem) => void;
  onDeleteIssue: (issueId: string) => Promise<boolean>;
  loading?: boolean;
}) {
  const [issueToDelete, setIssueToDelete] =
    React.useState<IssueListItem | null>(null);
  const [confirmationText, setConfirmationText] = React.useState("");
  const [isDeleting, setIsDeleting] = React.useState(false);

  async function handleDeleteIssue() {
    if (
      !issueToDelete ||
      confirmationText.trim().toLowerCase() !== "delete this issue" ||
      isDeleting
    ) {
      return;
    }

    setIsDeleting(true);
    try {
      if (await onDeleteIssue(issueToDelete.id)) {
        setIssueToDelete(null);
        setConfirmationText("");
      }
    } finally {
      setIsDeleting(false);
    }
  }

  if (issues.length === 0) {
    return (
      <div
        aria-live="polite"
        aria-busy={loading}
        className="flex min-h-64 flex-col items-center justify-center border-t border-border/70 px-6 text-center"
      >
        <div className="mb-3 flex size-11 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
          <CircleDashed className="size-5" />
        </div>
        <p className="text-sm font-medium">
          {loading ? "Loading issues..." : "No issues match these filters"}
        </p>
        {!loading && (
          <p className="mt-1 max-w-xs text-xs leading-5 text-muted-foreground">
            Try another search or clear a filter to see more of the project
            work.
          </p>
        )}
      </div>
    );
  }

  return (
    <>
      <div
        aria-busy={loading}
        className={`overflow-x-auto border-y border-border/70 transition-opacity duration-150 ${
          loading ? "pointer-events-none opacity-60" : ""
        }`}
      >
        <table className="w-full min-w-[980px] border-collapse text-left">
          <thead>
            <tr className="bg-muted/35 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              <th className="w-[30%] px-5 py-3.5">Issue</th>
              <th className="px-3 py-3.5">Type</th>
              <th className="px-3 py-3.5">Status</th>
              <th className="px-3 py-3.5">Priority</th>
              <th className="px-3 py-3.5">Due date</th>
              {/* <th className="px-3 py-3.5">Assignees</th> */}
              <th className="px-3 py-3.5">Created by</th>
              <th className="w-10 px-2 py-3.5">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {issues.map((issue) => (
              <tr
                aria-label={`Open ${issue.id}: ${issue.title}`}
                className="group cursor-pointer transition-colors hover:bg-muted/25 focus-visible:bg-muted/30 focus-visible:outline-none"
                key={issue.id}
                onClick={() => onOpenIssue(issue)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onOpenIssue(issue);
                  }
                }}
                tabIndex={0}
              >
                <td className="px-5 py-3.5">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="mt-0.5 shrink-0 font-mono text-[10px] font-medium tracking-tight text-muted-foreground">
                      <Ticket className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-medium leading-5 text-foreground">
                        {issue.title}
                      </p>
                      {/* <p className="mt-0.5 truncate text-xs leading-4 text-muted-foreground">
                      {issue.description}
                    </p> */}
                    </div>
                  </div>
                </td>
                <td className="px-3 py-3.5">
                  <IssueTypeBadge type={issue.type} />
                </td>
                <td className="px-3 py-3.5">
                  <IssueStatusBadge status={issue.status} />
                </td>
                <td className="px-3 py-3.5">
                  <IssuePriorityBadge priority={issue.priority} />
                </td>
                <td className="px-3 py-3.5">
                  <span
                    className={`inline-flex items-center gap-2 whitespace-nowrap text-xs ${
                      issue.deadline
                        ? "text-foreground/80"
                        : "text-muted-foreground"
                    }`}
                  >
                    <CalendarDays className="size-3.5 text-muted-foreground" />
                    {formatDeadline(issue.deadline)}
                  </span>
                </td>
                {/* <td className="max-w-52 px-3 py-3.5">
                <AssigneeCell issue={issue} />
              </td> */}
                <td className="px-3 py-3.5">
                  <div className="flex items-center gap-2">
                    <PersonAvatar
                      person={{
                        name: issue.createdBy,
                        initials:
                          issue.createdBy
                            .split(/\s+/)
                            .map((part) => part[0])
                            .join("")
                            .slice(0, 2)
                            .toUpperCase() || "?",
                        color: "bg-muted text-muted-foreground",
                        avatarUrl: issue.userAvator,
                      }}
                    />
                    <span className="max-w-28 truncate text-xs text-foreground/80">
                      {issue.createdBy}
                    </span>
                  </div>
                </td>
                <td
                  className="px-2 py-3.5"
                  onClick={(event) => event.stopPropagation()}
                  onKeyDown={(event) => event.stopPropagation()}
                >
                  {canDelete && (
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={
                          <Button
                            aria-label={`Actions for ${issue.id}`}
                            className="size-8 rounded-lg text-muted-foreground opacity-60 hover:opacity-100 group-hover:opacity-100"
                            size="icon-sm"
                            variant="ghost"
                          />
                        }
                      >
                        <MoreHorizontal className="size-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-44">
                        <DropdownMenuItem
                          onClick={() => {
                            setConfirmationText("");
                            setIssueToDelete(issue);
                          }}
                          variant="destructive"
                        >
                          <Trash2 />
                          Delete issue
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AlertDialog
        onOpenChange={(open) => {
          if (!open && !isDeleting) {
            setIssueToDelete(null);
            setConfirmationText("");
          }
        }}
        open={Boolean(issueToDelete)}
      >
        <AlertDialogContent className="w-[calc(100vw-2rem)] max-w-md gap-5 rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this issue?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently deletes &quot;{issueToDelete?.title}&quot; and
              cannot be undone. Type <strong>delete this issue</strong> to
              confirm.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <label className="grid gap-2 text-sm font-medium">
            Confirmation
            <Input
              autoComplete="off"
              autoFocus
              className="rounded-xl"
              onChange={(event) => setConfirmationText(event.target.value)}
              placeholder="delete this issue"
              value={confirmationText}
            />
          </label>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <Button
              disabled={
                confirmationText.trim().toLowerCase() !== "delete this issue" ||
                isDeleting
              }
              onClick={() => void handleDeleteIssue()}
              type="button"
              variant="destructive"
            >
              {isDeleting ? "Deleting..." : "Delete issue"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
