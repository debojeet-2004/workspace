"use client";

import * as React from "react";
import { ArrowUpRight, CircleDot } from "lucide-react";
import { toast } from "@/components/ui/toast";
import {
  addIssueComment,
  assignIssueToMember,
  deleteIssue,
  getAllIssues,
  getIssueComments,
  getIssueDrawerData,
  unassignIssueFromMember,
  updateIssue,
} from "../../actions/action";
import {
  CreateIssueButton,
  type CreatedIssuePayload,
} from "../../components/issue/create-issue-button";
import { IssueDetailsDrawer } from "./issue-details-drawer";
import { IssueFilters } from "./issue-filters";
import { IssuePagination } from "./issue-pagination";
import { IssueStatusTabs } from "./issue-status-tabs";
import { IssueTable } from "./issue-table";
import type {
  Issue,
  AssignableProjectMember,
  IssueComment,
  IssueListItem,
  IssuePriority,
  IssueStatus,
  IssueStatusTab,
  IssueType,
} from "./issue-types";

type IssueDetailsRecord = {
  id: string;
  title: string;
  type: IssueType;
  status: IssueStatus;
  priority: IssuePriority;
  deadline: Date | null;
  content: string | null;
  createdBy: string | null;
  userAvator: string | null;
  createdAt: Date;
  canAssign: boolean;
  canComment: boolean;
  assignees: {
    userId: string;
    userName: string;
    userAvator: string | null;
  }[];
};

const initialStatusCounts: Record<IssueStatusTab, number> = {
  all: 0,
  open: 0,
  in_progress: 0,
  review: 0,
  completed: 0,
};

function getPerson(
  name: string | null,
  avatarUrl: string | null,
  userId?: string,
) {
  const personName = name?.trim() || "Unknown user";
  const initials =
    personName
      .split(/\s+/)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "?";

  return {
    name: personName,
    initials,
    color: "bg-muted text-muted-foreground",
    avatarUrl,
    userId,
  };
}

function toIssueDetails(record: IssueDetailsRecord): Issue {
  return {
    id: record.id,
    title: record.title,
    description: record.content ?? "",
    type: record.type,
    status: record.status,
    priority: record.priority,
    deadline: record.deadline?.toISOString().slice(0, 10) ?? null,
    assignees: record.assignees.map((assignee) =>
      getPerson(assignee.userName, assignee.userAvator, assignee.userId),
    ),
    createdBy: getPerson(record.createdBy, record.userAvator),
    createdAt: record.createdAt.toISOString(),
    comments: [],
    canAssign: record.canAssign,
    canComment: record.canComment,
  };
}

export type InitialIssuesData = {
  issues: IssueListItem[];
  allIssues?: IssueListItem[];
  total: number;
  statusCounts: Record<IssueStatusTab, number>;
  canDelete: boolean;
};

type CachedIssueListResult = {
  issues: IssueListItem[];
  total: number;
  statusCounts: Record<IssueStatusTab, number>;
  canDelete: boolean;
};

function toStatusTabKey(status: IssueStatus): IssueStatusTab | null {
  if (status === "todo") return "open";
  if (
    status === "in_progress" ||
    status === "review" ||
    status === "completed"
  ) {
    return status;
  }
  return null;
}

export function IssuesPageClient({
  orgId,
  projectId,
  initialData,
}: {
  orgId: string;
  projectId: string;
  initialData?: InitialIssuesData;
}) {
  const [allIssues, setAllIssues] = React.useState<IssueListItem[] | null>(
    initialData?.allIssues ?? null,
  );
  const [issues, setIssues] = React.useState<IssueListItem[]>(
    initialData?.issues ?? [],
  );
  const [canDeleteIssues, setCanDeleteIssues] = React.useState(
    initialData?.canDelete ?? false,
  );
  const [total, setTotal] = React.useState(initialData?.total ?? 0);
  const [statusCounts, setStatusCounts] = React.useState(
    initialData?.statusCounts ?? initialStatusCounts,
  );
  const [isLoading, setIsLoading] = React.useState(!initialData);
  const [loadError, setLoadError] = React.useState("");
  const [statusTab, setStatusTab] = React.useState<IssueStatusTab>("all");
  const [search, setSearch] = React.useState("");
  const [type, setType] = React.useState<IssueType | "all">("all");
  const [priority, setPriority] = React.useState<IssuePriority | "all">("all");
  const [newestFirst, setNewestFirst] = React.useState(true);
  const [offset, setOffset] = React.useState(0);
  const [pageSize, setPageSize] = React.useState(6);
  const [selectedIssue, setSelectedIssue] = React.useState<Issue | null>(null);
  const [isDrawerLoading, setIsDrawerLoading] = React.useState(false);
  const [assignableMembers, setAssignableMembers] = React.useState<
    AssignableProjectMember[]
  >([]);
  const listRequestId = React.useRef(0);
  const drawerRequestId = React.useRef(0);
  const skipInitialFetch = React.useRef(Boolean(initialData));
  const listCacheRef = React.useRef<Map<string, CachedIssueListResult>>(
    new Map(),
  );
  const issueDetailsCacheRef = React.useRef<Map<string, Issue>>(new Map());
  const membersLoadedRef = React.useRef(false);

  const isClientFiltered = allIssues !== null;

  const clientView = React.useMemo(() => {
    if (!allIssues) return null;

    const normalizedSearch = search.trim().toLowerCase();
    const baseFiltered = allIssues.filter((item) => {
      if (type !== "all" && item.type !== type) return false;
      if (priority !== "all" && item.priority !== priority) return false;
      if (!normalizedSearch) return true;
      return (
        item.title.toLowerCase().includes(normalizedSearch) ||
        item.createdBy.toLowerCase().includes(normalizedSearch) ||
        item.id.toLowerCase().includes(normalizedSearch)
      );
    });

    const counts: Record<IssueStatusTab, number> = {
      all: baseFiltered.length,
      open: 0,
      in_progress: 0,
      review: 0,
      completed: 0,
    };
    for (const item of baseFiltered) {
      const tabKey = toStatusTabKey(item.status);
      if (tabKey) counts[tabKey] += 1;
    }

    const expectedStatus =
      statusTab === "all"
        ? undefined
        : statusTab === "open"
          ? "todo"
          : statusTab;
    const statusFiltered = expectedStatus
      ? baseFiltered.filter((item) => item.status === expectedStatus)
      : baseFiltered;

    const ordered = newestFirst
      ? statusFiltered
      : [...statusFiltered].reverse();
    const computedTotal = ordered.length;
    const computedPageCount = Math.max(1, Math.ceil(computedTotal / pageSize));
    const safeOffset = Math.min(offset, (computedPageCount - 1) * pageSize);

    return {
      issues: ordered.slice(safeOffset, safeOffset + pageSize),
      total: computedTotal,
      statusCounts: counts,
      offset: safeOffset,
    };
  }, [allIssues, newestFirst, offset, pageSize, priority, search, statusTab, type]);

  const loadIssues = React.useCallback(async () => {
    const cacheKey = `${statusTab}|${type}|${priority}|${search.trim()}|${newestFirst}|${offset}|${pageSize}`;
    const cached = listCacheRef.current.get(cacheKey);
    if (cached) {
      setIssues(cached.issues);
      setTotal(cached.total);
      setStatusCounts(cached.statusCounts);
      setCanDeleteIssues(cached.canDelete);
      setIsLoading(false);
      setLoadError("");
      return;
    }

    const requestId = ++listRequestId.current;
    setIsLoading(true);
    setLoadError("");

    try {
      const selectedStatus =
        statusTab === "all"
          ? undefined
          : statusTab === "open"
            ? "todo"
            : statusTab;
      const response = await getAllIssues({
        orgId,
        projectId,
        offset,
        limit: pageSize,
        status: selectedStatus,
        type: type === "all" ? undefined : type,
        priority: priority === "all" ? undefined : priority,
        search,
        newestFirst,
      });

      if (requestId !== listRequestId.current) return;
      if (!response.success) {
        setLoadError(response.errormessage);
        return;
      }

      const {
        total: issueTotal,
        statusCounts: counts,
        canDelete,
      } = response.meta ?? {};
      if (issueTotal === undefined || !counts || canDelete === undefined) {
        setLoadError("The issue list response was incomplete.");
        return;
      }
      const mappedIssues = response.data.map((row) => ({
        ...row,
        createdBy: row.createdBy ?? "Unknown user",
        deadline: row.deadline?.slice(0, 10) ?? null,
      }));
      const perStatus: Record<IssueStatus, number> = {
        cancled: 0,
        todo: 0,
        in_progress: 0,
        review: 0,
        completed: 0,
      };
      for (const count of counts) {
        perStatus[count.status] = count.total;
      }
      const computedCounts = {
        all: Object.values(perStatus).reduce((sum, count) => sum + count, 0),
        open: perStatus.todo,
        in_progress: perStatus.in_progress,
        review: perStatus.review,
        completed: perStatus.completed,
      };

      listCacheRef.current.set(cacheKey, {
        issues: mappedIssues,
        total: issueTotal,
        statusCounts: computedCounts,
        canDelete,
      });

      setIssues(mappedIssues);
      setTotal(issueTotal);
      setCanDeleteIssues(canDelete);
      setStatusCounts(computedCounts);

      const lastOffset =
        Math.max(Math.ceil(issueTotal / pageSize) - 1, 0) * pageSize;
      if (offset > lastOffset) setOffset(lastOffset);
    } catch (error) {
      if (requestId !== listRequestId.current) return;
      console.error("Could not load issues:", error);
      setLoadError("Unable to load issues. Please try again.");
    } finally {
      if (requestId === listRequestId.current) setIsLoading(false);
    }
  }, [
    newestFirst,
    offset,
    orgId,
    pageSize,
    priority,
    projectId,
    search,
    statusTab,
    type,
  ]);

  React.useEffect(() => {
    if (isClientFiltered) return;
    if (skipInitialFetch.current) {
      skipInitialFetch.current = false;
      return;
    }

    const timeout = window.setTimeout(
      () => void loadIssues(),
      search.trim() ? 250 : 0,
    );
    return () => window.clearTimeout(timeout);
  }, [isClientFiltered, loadIssues, search]);

  const handleIssueCreated = React.useCallback(
    (created: CreatedIssuePayload) => {
      const createdItem: IssueListItem = {
        id: created.id,
        title: created.title,
        type: created.type,
        status: created.status,
        priority: created.priority,
        deadline: created.deadline,
        createdBy: created.createdBy?.trim() || "You",
        userAvator: created.userAvator,
      };

      listCacheRef.current.clear();

      if (allIssues !== null) {
        setAllIssues((current) =>
          current ? [createdItem, ...current] : [createdItem],
        );
        return;
      }

      const tabKey = toStatusTabKey(createdItem.status);
      setStatusCounts((current) => ({
        ...current,
        all: current.all + 1,
        ...(tabKey ? { [tabKey]: current[tabKey] + 1 } : {}),
      }));

      const expectedStatus =
        statusTab === "all"
          ? undefined
          : statusTab === "open"
            ? "todo"
            : statusTab;
      const normalizedSearch = search.trim().toLowerCase();
      const matchesFilters =
        (!expectedStatus || createdItem.status === expectedStatus) &&
        (type === "all" || createdItem.type === type) &&
        (priority === "all" || createdItem.priority === priority) &&
        (!normalizedSearch ||
          createdItem.title.toLowerCase().includes(normalizedSearch) ||
          createdItem.createdBy.toLowerCase().includes(normalizedSearch) ||
          createdItem.id.toLowerCase().includes(normalizedSearch));

      if (!matchesFilters) return;

      setTotal((current) => current + 1);
      if (offset === 0 && newestFirst) {
        setIssues((current) => [createdItem, ...current].slice(0, pageSize));
      } else if (!newestFirst && issues.length < pageSize) {
        setIssues((current) => [...current, createdItem]);
      } else {
        void loadIssues();
      }
    },
    [
      allIssues,
      issues.length,
      loadIssues,
      newestFirst,
      offset,
      pageSize,
      priority,
      search,
      statusTab,
      type,
    ],
  );

  function updateFilters<T>(setter: React.Dispatch<React.SetStateAction<T>>) {
    return (value: T) => {
      setter(value);
      setOffset(0);
    };
  }

  async function handleOpenIssue(issue: IssueListItem) {
    const requestId = ++drawerRequestId.current;
    const cachedIssue = issueDetailsCacheRef.current.get(issue.id);

    if (cachedIssue) {
      setSelectedIssue(cachedIssue);
      setIsDrawerLoading(false);
    } else {
      setSelectedIssue({
        id: issue.id,
        title: issue.title,
        description: "",
        type: issue.type,
        status: issue.status,
        priority: issue.priority,
        deadline: issue.deadline,
        createdAt: "",
        assignees: [],
        createdBy: getPerson(issue.createdBy, issue.userAvator),
        comments: [],
      });
      setIsDrawerLoading(true);
    }

    try {
      const response = await getIssueDrawerData({
        orgId,
        projectId,
        issueId: issue.id,
        includeMembers: !membersLoadedRef.current,
      });

      if (requestId !== drawerRequestId.current) return;

      if (!response.success) {
        if (!cachedIssue) {
          setSelectedIssue(null);
          setIsDrawerLoading(false);
        }
        toast.add({
          type: "error",
          title: "Could not load issue",
          description: response.errormessage,
        });
        return;
      }

      const details = toIssueDetails(response.data.issue);
      const comments = response.data.comments.map((comment) => ({
        id: comment.id,
        body: comment.content,
        createdAt: comment.createdAt.toISOString(),
        author: getPerson(comment.userName, comment.userImage),
      }));

      if (response.data.assignableMembers) {
        setAssignableMembers(response.data.assignableMembers);
        membersLoadedRef.current = true;
      }

      const fullIssue: Issue = { ...details, comments };
      issueDetailsCacheRef.current.set(issue.id, fullIssue);
      setSelectedIssue(fullIssue);
      setIsDrawerLoading(false);
    } catch (error) {
      if (requestId !== drawerRequestId.current) return;
      console.error("Could not load issue details:", error);
      if (!cachedIssue) {
        setSelectedIssue(null);
        setIsDrawerLoading(false);
      }
      toast.add({
        type: "error",
        title: "Could not load issue",
        description: "Please try again.",
      });
    }
  }

  async function handleSaveIssue(
    issueId: string,
    changes: Pick<
      Issue,
      "title" | "description" | "type" | "status" | "priority" | "deadline"
    >,
  ): Promise<boolean> {
    try {
      const response = await updateIssue({
        orgId,
        projectId,
        issueId,
        issue: {
          title: changes.title,
          content: changes.description,
          type: changes.type,
          status: changes.status,
          priority: changes.priority,
          deadline: changes.deadline
            ? new Date(`${changes.deadline}T00:00:00`)
            : null,
        },
      });

      if (!response.success) {
        toast.add({
          type: "error",
          title: "Could not update issue",
          description: response.errormessage,
        });
        return false;
      }

      listCacheRef.current.clear();

      const cachedDetail = issueDetailsCacheRef.current.get(issueId);
      if (cachedDetail) {
        issueDetailsCacheRef.current.set(issueId, { ...cachedDetail, ...changes });
      }
      setSelectedIssue((current) =>
        current?.id === issueId ? { ...current, ...changes } : current,
      );

      if (allIssues !== null) {
        setAllIssues((current) =>
          current
            ? current.map((item) =>
                item.id === issueId
                  ? {
                      ...item,
                      title: changes.title,
                      type: changes.type,
                      status: changes.status,
                      priority: changes.priority,
                      deadline: changes.deadline,
                    }
                  : item,
              )
            : null,
        );
      } else {
        const previousIssue = issues.find((item) => item.id === issueId);
        if (previousIssue && previousIssue.status !== changes.status) {
          const prevTab = toStatusTabKey(previousIssue.status);
          const nextTab = toStatusTabKey(changes.status);
          setStatusCounts((current) => ({
            ...current,
            ...(prevTab ? { [prevTab]: Math.max(0, current[prevTab] - 1) } : {}),
            ...(nextTab ? { [nextTab]: current[nextTab] + 1 } : {}),
          }));
        }

        const expectedStatus =
          statusTab === "all"
            ? undefined
            : statusTab === "open"
              ? "todo"
              : statusTab;
        const statusStillMatches =
          !expectedStatus || changes.status === expectedStatus;
        const typeStillMatches = type === "all" || changes.type === type;
        const priorityStillMatches =
          priority === "all" || changes.priority === priority;

        if (statusStillMatches && typeStillMatches && priorityStillMatches) {
          setIssues((current) =>
            current.map((item) =>
              item.id === issueId
                ? {
                    ...item,
                    title: changes.title,
                    type: changes.type,
                    status: changes.status,
                    priority: changes.priority,
                    deadline: changes.deadline,
                  }
                : item,
            ),
          );
        } else {
          setIssues((current) => current.filter((item) => item.id !== issueId));
          setTotal((current) => Math.max(0, current - 1));
        }
      }

      toast.add({
        type: "success",
        title: "Issue updated",
        description: "Your changes have been saved.",
      });
      return true;
    } catch (error) {
      console.error("Could not update issue:", error);
      toast.add({
        type: "error",
        title: "Could not update issue",
        description: "Please try again.",
      });
      return false;
    }
  }

  async function handleAssignMember(
    issueId: string,
    assigneeId: string,
  ): Promise<boolean> {
    try {
      const response = await assignIssueToMember({
        orgId,
        projectId,
        issueId,
        assigneeId,
      });
      if (!response.success) {
        toast.add({
          type: "error",
          title: "Could not assign issue",
          description: response.errormessage,
        });
        return false;
      }

      const member = assignableMembers.find(
        (candidate) => candidate.userId === assigneeId,
      );
      if (member) {
        const person = getPerson(
          member.userName,
          member.userImage,
          member.userId,
        );
        const appendAssignee = (target: Issue): Issue =>
          target.assignees.some(
            (assignee) => assignee.userId === member.userId,
          )
            ? target
            : { ...target, assignees: [...target.assignees, person] };

        const cachedDetail = issueDetailsCacheRef.current.get(issueId);
        if (cachedDetail) {
          issueDetailsCacheRef.current.set(issueId, appendAssignee(cachedDetail));
        }
        setSelectedIssue((current) =>
          current && current.id === issueId ? appendAssignee(current) : current,
        );
      }
      toast.add({
        type: "success",
        title: "Issue assigned",
        description: member
          ? `Assigned to ${member.userName}.`
          : "Assignment saved.",
      });
      return true;
    } catch (error) {
      console.error("Could not assign issue:", error);
      toast.add({
        type: "error",
        title: "Could not assign issue",
        description: "Please try again.",
      });
      return false;
    }
  }

  async function handleUnassignMember(
    issueId: string,
    assigneeId: string,
  ): Promise<boolean> {
    try {
      const response = await unassignIssueFromMember({
        orgId,
        projectId,
        issueId,
        assigneeId,
      });
      if (!response.success) {
        toast.add({
          type: "error",
          title: "Could not unassign member",
          description: response.errormessage,
        });
        return false;
      }

      const removeAssignee = (target: Issue): Issue => ({
        ...target,
        assignees: target.assignees.filter(
          (assignee) => assignee.userId !== assigneeId,
        ),
      });
      const cachedDetail = issueDetailsCacheRef.current.get(issueId);
      if (cachedDetail) {
        issueDetailsCacheRef.current.set(issueId, removeAssignee(cachedDetail));
      }
      setSelectedIssue((current) =>
        current?.id === issueId ? removeAssignee(current) : current,
      );
      toast.add({
        type: "success",
        title: "Member unassigned",
        description: "The issue assignment was removed.",
      });
      return true;
    } catch (error) {
      console.error("Could not unassign issue member:", error);
      toast.add({
        type: "error",
        title: "Could not unassign member",
        description: "Please try again.",
      });
      return false;
    }
  }

  async function handleDeleteIssue(issueId: string): Promise<boolean> {
    try {
      const response = await deleteIssue({ orgId, projectId, issueId });
      if (!response.success) {
        toast.add({
          type: "error",
          title: "Could not delete issue",
          description: response.errormessage,
        });
        return false;
      }

      listCacheRef.current.clear();
      issueDetailsCacheRef.current.delete(issueId);
      setSelectedIssue((current) => (current?.id === issueId ? null : current));

      if (allIssues !== null) {
        setAllIssues((current) =>
          current ? current.filter((item) => item.id !== issueId) : null,
        );
      } else {
        const deletedItem = issues.find((item) => item.id === issueId);
        setIssues((current) => current.filter((item) => item.id !== issueId));
        setTotal((current) => Math.max(0, current - 1));
        if (deletedItem) {
          const tabKey = toStatusTabKey(deletedItem.status);
          setStatusCounts((current) => ({
            ...current,
            all: Math.max(0, current.all - 1),
            ...(tabKey ? { [tabKey]: Math.max(0, current[tabKey] - 1) } : {}),
          }));
        }
        if (issues.length <= 1 && (total > 1 || offset > 0)) {
          void loadIssues();
        }
      }
      toast.add({
        type: "success",
        title: "Issue deleted",
        description: "The issue and its related data were removed.",
      });
      return true;
    } catch (error) {
      console.error("Could not delete issue:", error);
      toast.add({
        type: "error",
        title: "Could not delete issue",
        description: "Please try again.",
      });
      return false;
    }
  }

  async function handleAddComment(
    issueId: string,
    content: string,
  ): Promise<boolean> {
    let commentSaved = false;
    try {
      const response = await addIssueComment({
        orgId,
        projectId,
        issueId,
        content,
      });
      if (!response.success) {
        toast.add({
          type: "error",
          title: "Could not add comment",
          description: response.errormessage,
        });
        return false;
      }
      commentSaved = true;

      const commentsResponse = await getIssueComments({
        orgId,
        projectId,
        issueId,
      });
      if (commentsResponse.success) {
        const comments: IssueComment[] = commentsResponse.data.map(
          (comment) => ({
            id: comment.id,
            body: comment.content,
            createdAt: comment.createdAt.toISOString(),
            author: getPerson(comment.userName, comment.userImage),
          }),
        );
        const cachedDetail = issueDetailsCacheRef.current.get(issueId);
        if (cachedDetail) {
          issueDetailsCacheRef.current.set(issueId, { ...cachedDetail, comments });
        }
        setSelectedIssue((current) =>
          current?.id === issueId ? { ...current, comments } : current,
        );
      } else {
        toast.add({
          type: "error",
          title: "Comment saved",
          description: "The comment was saved, but the list could not refresh.",
        });
      }
      return true;
    } catch (error) {
      console.error("Could not add issue comment:", error);
      toast.add({
        type: "error",
        title: commentSaved ? "Comment saved" : "Could not add comment",
        description: commentSaved
          ? "The comment was saved, but the list could not refresh."
          : "Please try again.",
      });
      return commentSaved;
    }
  }

  const activeIssues = clientView ? clientView.issues : issues;
  const activeTotal = clientView ? clientView.total : total;
  const activeStatusCounts = clientView ? clientView.statusCounts : statusCounts;
  const activeLoading = clientView ? false : isLoading;
  const pageCount = Math.max(1, Math.ceil(activeTotal / pageSize));
  const currentOffset = clientView
    ? clientView.offset
    : Math.min(offset, (pageCount - 1) * pageSize);

  return (
    <section
      aria-label={`Issues for project ${projectId}`}
      aria-busy={activeLoading}
      className="mx-auto flex w-full flex-col gap-6"
    >
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3.5">
          <span className="mt-1 flex size-10 shrink-0 items-center justify-center rounded-2xl bg-foreground text-background shadow-sm">
            <CircleDot className="size-[18px]" />
          </span>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Project workspace
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-[28px]">
              Issues
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Keep work visible, assigned, and moving forward.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <CreateIssueButton
            onCreated={handleIssueCreated}
            orgId={orgId}
            projectId={projectId}
            revalidate="issues"
          />
        </div>
      </header>

      {loadError && (
        <p
          className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
          role="alert"
        >
          {loadError}
        </p>
      )}

      <section className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm shadow-black/[0.02]">
        <div className="overflow-x-auto px-4 pt-1 sm:px-5">
          <IssueStatusTabs
            activeTab={statusTab}
            counts={activeStatusCounts}
            onChange={updateFilters(setStatusTab)}
          />
        </div>

        <div className="px-4 sm:px-5">
          <IssueFilters
            newestFirst={newestFirst}
            onPriorityChange={updateFilters(setPriority)}
            onSearchChange={updateFilters(setSearch)}
            onSortToggle={() => setNewestFirst((current) => !current)}
            onTypeChange={updateFilters(setType)}
            priority={priority}
            search={search}
            type={type}
          />
        </div>

        <IssueTable
          canDelete={canDeleteIssues}
          issues={activeIssues}
          loading={activeLoading}
          onDeleteIssue={handleDeleteIssue}
          onOpenIssue={(issue) => void handleOpenIssue(issue)}
        />
        <IssuePagination
          offset={currentOffset}
          onOffsetChange={setOffset}
          onPageSizeChange={(nextPageSize) => {
            setPageSize(nextPageSize);
            setOffset(0);
          }}
          pageSize={pageSize}
          total={activeTotal}
        />
      </section>

      <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <ArrowUpRight className="size-3.5" />
        Issue data is saved to this project.
      </p>
      {selectedIssue && (
        <IssueDetailsDrawer
          assignableMembers={assignableMembers}
          issue={selectedIssue}
          key={selectedIssue.id}
          loadingDetails={isDrawerLoading}
          onAddComment={handleAddComment}
          onAssignMember={handleAssignMember}
          onOpenChange={(open) => {
            if (!open) {
              drawerRequestId.current += 1;
              setSelectedIssue(null);
              setIsDrawerLoading(false);
            }
          }}
          onUnassignMember={handleUnassignMember}
          onSave={handleSaveIssue}
        />
      )}
    </section>
  );
}
