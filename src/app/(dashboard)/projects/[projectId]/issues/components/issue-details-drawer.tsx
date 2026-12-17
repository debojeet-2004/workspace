"use client";

import * as React from "react";
import {
  CalendarDays,
  MessageSquareText,
  Search,
  Send,
  Tag,
  UserRound,
  UserRoundPlus,
  X,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type {
  AssignableProjectMember,
  Issue,
  IssueComment,
  IssuePerson,
  IssuePriority,
  IssueStatus,
  IssueType,
} from "./issue-types";

type IssueChanges = Pick<
  Issue,
  "title" | "description" | "type" | "status" | "priority" | "deadline"
>;

function formatCommentDate(date: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(date));
}

function DetailAvatar({ person }: { person: IssuePerson }) {
  return (
    <Avatar
      aria-label={person.name}
      className={`${person.color} size-7 ring-2 ring-background`}
      size="sm"
    >
      {person.avatarUrl && <AvatarImage src={person.avatarUrl} />}
      <AvatarFallback className={`${person.color} text-[9px] font-semibold`}>
        {person.initials}
      </AvatarFallback>
    </Avatar>
  );
}

function CommentItem({ comment }: { comment: IssueComment }) {
  return (
    <article className="flex gap-3">
      <DetailAvatar person={comment.author} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <p className="text-xs font-medium">{comment.author.name}</p>
          <time
            className="text-[10px] text-muted-foreground"
            dateTime={comment.createdAt}
          >
            {formatCommentDate(comment.createdAt)}
          </time>
        </div>
        <p className="mt-1 whitespace-pre-wrap text-xs leading-5 text-foreground/80">
          {comment.body}
        </p>
      </div>
    </article>
  );
}

function IssueDetailsDrawerSkeleton() {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Skeleton className="h-3.5 w-10" />
            <Skeleton className="h-10 w-full rounded-xl" />
          </div>
          <div className="space-y-1.5">
            <Skeleton className="h-3.5 w-20" />
            <Skeleton className="h-28 w-full rounded-xl" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="space-y-1.5">
                <Skeleton className="h-3.5 w-16" />
                <Skeleton className="h-9 w-full rounded-xl" />
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3 rounded-xl border border-border/70 bg-muted/20 p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="space-y-1.5">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-3 w-48" />
            </div>
            <Skeleton className="h-8 w-28 rounded-lg" />
          </div>
          <div className="flex flex-wrap gap-2">
            <Skeleton className="h-11 w-44 rounded-lg" />
            <Skeleton className="h-11 w-44 rounded-lg" />
          </div>
        </div>

        <div className="grid gap-4 rounded-xl border border-border/70 bg-muted/20 p-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Skeleton className="h-3.5 w-20" />
            <div className="flex items-center gap-2.5">
              <Skeleton className="size-7 rounded-full" />
              <Skeleton className="h-4 w-28" />
            </div>
          </div>
          <div className="space-y-2">
            <Skeleton className="h-3.5 w-16" />
            <Skeleton className="h-4 w-24" />
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-border/70 pb-3">
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-4 w-6 rounded-full" />
          </div>
          {Array.from({ length: 2 }).map((_, index) => (
            <div key={index} className="flex gap-3">
              <Skeleton className="size-7 shrink-0 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3.5 w-32" />
                <Skeleton className="h-4 w-full" />
              </div>
            </div>
          ))}
        </div>
      </div>

      <DrawerFooter className="mt-0 flex-row justify-end border-t border-border/70 bg-background px-6 py-4">
        <Skeleton className="h-9 w-20 rounded-xl" />
        <Skeleton className="h-9 w-28 rounded-xl" />
      </DrawerFooter>
    </div>
  );
}

export function IssueDetailsDrawer({
  issue,
  assignableMembers,
  loadingDetails = false,
  onOpenChange,
  onSave,
  onAddComment,
  onAssignMember,
  onUnassignMember,
}: {
  issue: Issue;
  assignableMembers: AssignableProjectMember[];
  loadingDetails?: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (issueId: string, changes: IssueChanges) => Promise<boolean>;
  onAddComment: (issueId: string, content: string) => Promise<boolean>;
  onAssignMember: (issueId: string, assigneeId: string) => Promise<boolean>;
  onUnassignMember: (issueId: string, assigneeId: string) => Promise<boolean>;
}) {
  return (
    <Drawer onOpenChange={onOpenChange} open swipeDirection="right">
      <DrawerContent className="min-w-2xl rounded-none border-l border-border p-0">
        <DrawerHeader className="border-b border-border/70 px-6 py-5 text-left">
          <div className="mb-2 flex items-center gap-2">
            <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
              Project issue 💠
            </span>
            <span className="font-mono text-[11px] font-medium text-muted-foreground">
              {issue.id}
            </span>
            <span className="size-1 rounded-full bg-border" />
          </div>
          <DrawerTitle className="pr-10 text-lg font-semibold tracking-tight">
            {issue.title}
          </DrawerTitle>
          <DrawerDescription className="sr-only">
            View and edit the details, assignees, and comments for {issue.id}.
          </DrawerDescription>
        </DrawerHeader>

        {loadingDetails ? (
          <IssueDetailsDrawerSkeleton />
        ) : (
          <IssueDetailsDrawerBody
            key={issue.id}
            issue={issue}
            assignableMembers={assignableMembers}
            onOpenChange={onOpenChange}
            onSave={onSave}
            onAddComment={onAddComment}
            onAssignMember={onAssignMember}
            onUnassignMember={onUnassignMember}
          />
        )}
      </DrawerContent>
    </Drawer>
  );
}

function IssueDetailsDrawerBody({
  issue,
  assignableMembers,
  onOpenChange,
  onSave,
  onAddComment,
  onAssignMember,
  onUnassignMember,
}: {
  issue: Issue;
  assignableMembers: AssignableProjectMember[];
  onOpenChange: (open: boolean) => void;
  onSave: (issueId: string, changes: IssueChanges) => Promise<boolean>;
  onAddComment: (issueId: string, content: string) => Promise<boolean>;
  onAssignMember: (issueId: string, assigneeId: string) => Promise<boolean>;
  onUnassignMember: (issueId: string, assigneeId: string) => Promise<boolean>;
}) {
  const [title, setTitle] = React.useState(issue.title);
  const [description, setDescription] = React.useState(issue.description);
  const [type, setType] = React.useState<IssueType>(issue.type);
  const [status, setStatus] = React.useState<IssueStatus>(issue.status);
  const [priority, setPriority] = React.useState<IssuePriority>(issue.priority);
  const [deadline, setDeadline] = React.useState(issue.deadline ?? "");
  const [commentText, setCommentText] = React.useState("");
  const [isSaving, setIsSaving] = React.useState(false);
  const [isCommenting, setIsCommenting] = React.useState(false);
  const [assignDialogOpen, setAssignDialogOpen] = React.useState(false);
  const [memberSearch, setMemberSearch] = React.useState("");
  const [assigningMemberId, setAssigningMemberId] = React.useState("");
  const [unassigningMemberId, setUnassigningMemberId] = React.useState("");
  const comments = issue.comments ?? [];
  const filteredMembers = React.useMemo(() => {
    const query = memberSearch.trim().toLowerCase();
    return assignableMembers.filter(
      (member) =>
        !issue.assignees.some(
          (assignee) => assignee.userId === member.userId,
        ) &&
        (!query ||
          `${member.userName} ${member.userEmail}`
            .toLowerCase()
            .includes(query)),
    );
  }, [assignableMembers, issue.assignees, memberSearch]);

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    setIsSaving(true);
    try {
      const saved = await onSave(issue.id, {
        title: trimmedTitle,
        description: description.trim(),
        type,
        status,
        priority,
        deadline: deadline || null,
      });
      if (saved) onOpenChange(false);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleAddComment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = commentText.trim();
    if (!body || isCommenting) return;

    setIsCommenting(true);
    try {
      if (await onAddComment(issue.id, body)) setCommentText("");
    } finally {
      setIsCommenting(false);
    }
  }

  async function handleAssignMember(member: AssignableProjectMember) {
    setAssigningMemberId(member.userId);
    try {
      if (await onAssignMember(issue.id, member.userId)) {
        setAssignDialogOpen(false);
        setMemberSearch("");
      }
    } finally {
      setAssigningMemberId("");
    }
  }

  async function handleUnassignMember(assigneeId: string) {
    setUnassigningMemberId(assigneeId);
    try {
      await onUnassignMember(issue.id, assigneeId);
    } finally {
      setUnassigningMemberId("");
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 overflow-y-auto overscroll-contain px-6 py-5">
            <form id="issue-edit-form" onSubmit={handleSave}>
              <div className="space-y-6">
                <section className="space-y-4" aria-label="Issue details">
                  <label className="grid gap-1.5 text-xs font-medium">
                    Title
                    <Input
                      className="h-10 rounded-xl border-border/70 bg-background"
                      maxLength={200}
                      onChange={(event) => setTitle(event.target.value)}
                      required
                      value={title}
                    />
                  </label>

                  <label className="grid gap-1.5 text-xs font-medium">
                    Description
                    <textarea
                      className="min-h-28 resize-y rounded-xl border border-border/70 bg-background px-3 py-2.5 text-sm font-normal leading-6 outline-none transition focus-visible:ring-3 focus-visible:ring-ring/30"
                      onChange={(event) => setDescription(event.target.value)}
                      placeholder="Add context, acceptance criteria, or links..."
                      value={description}
                    />
                  </label>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="grid gap-1.5 text-xs font-medium">
                      Type
                      <Select
                        onValueChange={(value) => {
                          if (
                            value === "bug" ||
                            value === "feature" ||
                            value === "improvement"
                          ) {
                            setType(value);
                          }
                        }}
                        value={type}
                      >
                        <SelectTrigger className="w-full rounded-xl border-border/70 bg-background shadow-none">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="bug">Bug</SelectItem>
                          <SelectItem value="feature">Feature</SelectItem>
                          <SelectItem value="improvement">
                            Improvement
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </label>

                    <label className="grid gap-1.5 text-xs font-medium">
                      Status
                      <Select
                        onValueChange={(value) => {
                          if (
                            value === "todo" ||
                            value === "in_progress" ||
                            value === "review" ||
                            value === "completed" ||
                            value === "cancled"
                          ) {
                            setStatus(value);
                          }
                        }}
                        value={status}
                      >
                        <SelectTrigger className="w-full rounded-xl border-border/70 bg-background shadow-none">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="todo">Open</SelectItem>
                          <SelectItem value="in_progress">
                            In progress
                          </SelectItem>
                          <SelectItem value="review">In review</SelectItem>
                          <SelectItem value="completed">Completed</SelectItem>
                          <SelectItem value="cancled">Canceled</SelectItem>
                        </SelectContent>
                      </Select>
                    </label>

                    <label className="grid gap-1.5 text-xs font-medium">
                      Priority
                      <Select
                        onValueChange={(value) => {
                          if (
                            value === "low" ||
                            value === "medium" ||
                            value === "high" ||
                            value === "urgent"
                          ) {
                            setPriority(value);
                          }
                        }}
                        value={priority}
                      >
                        <SelectTrigger className="w-full rounded-xl border-border/70 bg-background shadow-none">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="urgent">Urgent</SelectItem>
                          <SelectItem value="high">High</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="low">Low</SelectItem>
                        </SelectContent>
                      </Select>
                    </label>

                    <label className="grid gap-1.5 text-xs font-medium">
                      Due date
                      <Input
                        className="rounded-xl border-border/70 bg-background"
                        onChange={(event) => setDeadline(event.target.value)}
                        type="date"
                        value={deadline}
                      />
                    </label>
                  </div>
                </section>

                <section
                  aria-label="Issue assignees"
                  className="space-y-3 rounded-xl border border-border/70 bg-muted/20 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                        <UserRound className="size-3.5" />
                        Assignees
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        People responsible for moving this issue forward.
                      </p>
                    </div>
                    {issue.canAssign && (
                      <AlertDialog
                        onOpenChange={setAssignDialogOpen}
                        open={assignDialogOpen}
                      >
                        <Button
                          className="h-8 rounded-lg px-2.5 text-xs"
                          onClick={() => setAssignDialogOpen(true)}
                          type="button"
                          variant="outline"
                        >
                          <UserRoundPlus className="size-3.5" />
                          Assign members
                        </Button>
                        <AlertDialogContent className="w-[calc(100vw-2rem)] max-w-md gap-4 rounded-2xl">
                          <AlertDialogHeader>
                            <AlertDialogTitle>Assign issue</AlertDialogTitle>
                            <AlertDialogDescription>
                              Search project developers and project managers by
                              name or email.
                            </AlertDialogDescription>
                          </AlertDialogHeader>

                          <div className="relative">
                            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                              autoFocus
                              className="rounded-xl pl-9"
                              onChange={(event) =>
                                setMemberSearch(event.target.value)
                              }
                              placeholder="Search name or email..."
                              value={memberSearch}
                            />
                          </div>

                          <div className="max-h-72 space-y-1 overflow-y-auto">
                            {filteredMembers.length ? (
                              filteredMembers.map((member) => {
                                const person: IssuePerson = {
                                  name: member.userName,
                                  initials:
                                    member.userName
                                      .split(/\s+/)
                                      .map((part) => part[0])
                                      .join("")
                                      .slice(0, 2)
                                      .toUpperCase() || "?",
                                  color: "bg-muted text-muted-foreground",
                                  avatarUrl: member.userImage,
                                };
                                const isAssigning =
                                  assigningMemberId === member.userId;

                                return (
                                  <button
                                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-accent disabled:cursor-wait disabled:opacity-60"
                                    disabled={Boolean(assigningMemberId)}
                                    key={member.userId}
                                    onClick={() =>
                                      void handleAssignMember(member)
                                    }
                                    type="button"
                                  >
                                    <DetailAvatar person={person} />
                                    <span className="min-w-0 flex-1">
                                      <span className="block truncate text-sm font-medium">
                                        {member.userName}
                                      </span>
                                      <span className="block truncate text-xs text-muted-foreground">
                                        {member.userEmail}
                                      </span>
                                    </span>
                                    <span className="shrink-0 text-[10px] capitalize text-muted-foreground">
                                      {isAssigning
                                        ? "Assigning..."
                                        : member.role.replace("_", " ")}
                                    </span>
                                  </button>
                                );
                              })
                            ) : (
                              <p className="px-3 py-8 text-center text-sm text-muted-foreground">
                                No unassigned project members match.
                              </p>
                            )}
                          </div>
                        </AlertDialogContent>
                      </AlertDialog>
                    )}
                  </div>

                  {issue.assignees.length ? (
                    <div className="flex flex-wrap gap-2">
                      {issue.assignees.map((person) => (
                        <div
                          className="flex min-w-0 max-w-full flex-[0_1_13rem] items-center gap-3 rounded-lg border border-border/60 bg-background px-3 py-2.5"
                          key={person.userId ?? person.name}
                        >
                          <DetailAvatar person={person} />
                          <span className="min-w-0 flex-1 truncate text-sm font-medium">
                            {person.name}
                          </span>
                          {issue.canAssign && person.userId && (
                            <Button
                              aria-label={`Unassign ${person.name}`}
                              className="size-7 shrink-0 rounded-md text-muted-foreground hover:text-destructive"
                              disabled={Boolean(unassigningMemberId)}
                              onClick={() => {
                                const userId = person.userId;
                                if (userId) void handleUnassignMember(userId);
                              }}
                              title={`Unassign ${person.name}`}
                              type="button"
                              variant="ghost"
                            >
                              {unassigningMemberId === person.userId ? (
                                <span className="size-3 animate-spin rounded-full border border-current border-r-transparent" />
                              ) : (
                                <X className="size-3.5" />
                              )}
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="rounded-lg border border-dashed border-border/70 px-3 py-4 text-center text-xs text-muted-foreground">
                      No members assigned yet.
                    </p>
                  )}
                </section>

                <section
                  aria-label="Issue activity"
                  className="grid gap-4 rounded-xl border border-border/70 bg-muted/20 p-4 sm:grid-cols-2"
                >
                  <div className="space-y-2">
                    <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                      <Tag className="size-3.5" />
                      Created by
                    </p>
                    <div className="flex min-w-0 items-center gap-2.5">
                      <DetailAvatar person={issue.createdBy} />
                      <span className="truncate text-sm font-medium">
                        {issue.createdBy.name}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                      <CalendarDays className="size-3.5" />
                      Created
                    </p>
                    <time
                      className="text-sm font-medium"
                      dateTime={issue.createdAt}
                    >
                      {new Intl.DateTimeFormat("en", {
                        dateStyle: "medium",
                      }).format(
                        new Date(`${issue.createdAt.slice(0, 10)}T12:00:00`),
                      )}
                    </time>
                  </div>
                </section>
              </div>
            </form>

            <section aria-label="Comments" className="mt-6 space-y-4">
              <div className="flex items-center justify-between border-b border-border/70 pb-3">
                <h3 className="flex items-center gap-2 text-sm font-semibold">
                  <MessageSquareText className="size-4 text-muted-foreground" />
                  Activity & comments
                </h3>
                <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] tabular-nums text-muted-foreground">
                  {comments.length}
                </span>
              </div>

              {comments.length ? (
                <div className="space-y-5">
                  {comments.map((comment) => (
                    <CommentItem comment={comment} key={comment.id} />
                  ))}
                </div>
              ) : (
                <p className="py-2 text-xs text-muted-foreground">
                  No comments yet. Start the conversation below.
                </p>
              )}

              {issue.canComment ? (
                <form
                  className="rounded-xl border border-border/70 bg-muted/20 p-3"
                  onSubmit={handleAddComment}
                >
                  <label className="sr-only" htmlFor={`comment-${issue.id}`}>
                    Add a comment
                  </label>
                  <textarea
                    className="min-h-20 w-full resize-y bg-transparent text-sm leading-5 outline-none placeholder:text-muted-foreground"
                    id={`comment-${issue.id}`}
                    maxLength={20000}
                    onChange={(event) => setCommentText(event.target.value)}
                    placeholder="Write a comment..."
                    value={commentText}
                  />
                  <div className="flex justify-end border-t border-border/60 pt-2">
                    <Button
                      className="h-8 rounded-lg px-3"
                      disabled={!commentText.trim() || isCommenting}
                      size="sm"
                      type="submit"
                    >
                      <Send className="size-3.5" />
                      {isCommenting ? "Posting..." : "Comment"}
                    </Button>
                  </div>
                </form>
              ) : (
                <p className="rounded-xl border border-border/70 bg-muted/20 p-3 text-xs text-muted-foreground">
                  Commenting is available to developers and project managers.
                </p>
              )}
            </section>
          </div>

          <DrawerFooter className="mt-0 flex-row justify-end border-t border-border/70 bg-background px-6 py-4">
            <Button
              className="rounded-xl"
              onClick={() => onOpenChange(false)}
              disabled={isSaving}
              type="button"
              variant="outline"
            >
              Cancel
            </Button>
            <Button
              className="rounded-xl"
              disabled={!title.trim() || isSaving}
              form="issue-edit-form"
              type="submit"
            >
              {isSaving ? "Saving..." : "Save changes"}
            </Button>
          </DrawerFooter>
        </div>
  );
}
