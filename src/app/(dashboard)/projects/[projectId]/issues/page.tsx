import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { getSession } from "@/lib/session";
import { getAllIssues } from "../actions/action";
import {
  IssuesPageClient,
  type InitialIssuesData,
} from "./components/issues-page-client";
import type { IssueStatus, IssueStatusTab } from "./components/issue-types";

function IssuesPageSkeleton() {
  return (
    <div className="mx-auto flex w-full flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-2">
          <Skeleton className="h-3.5 w-28" />
          <Skeleton className="h-7 w-24" />
          <Skeleton className="h-4 w-64" />
        </div>
        <Skeleton className="h-9 w-32 rounded-xl" />
      </div>
      <Skeleton className="h-[460px] w-full rounded-2xl" />
    </div>
  );
}

const CLIENT_FILTER_LIMIT = 500;
const INITIAL_PAGE_SIZE = 6;

async function IssuesPageContent({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const [{ projectId }, session] = await Promise.all([params, getSession()]);
  const orgId = session?.session?.activeOrganizationId;

  if (!orgId) {
    notFound();
  }

  const response = await getAllIssues({
    orgId,
    projectId,
    offset: 0,
    limit: CLIENT_FILTER_LIMIT,
    newestFirst: true,
  });

  let initialData: InitialIssuesData | undefined;
  if (response.success && response.meta) {
    const perStatus: Record<IssueStatus, number> = {
      cancled: 0,
      todo: 0,
      in_progress: 0,
      review: 0,
      completed: 0,
    };
    for (const count of response.meta.statusCounts) {
      perStatus[count.status] = count.total;
    }
    const statusCounts: Record<IssueStatusTab, number> = {
      all: Object.values(perStatus).reduce((sum, count) => sum + count, 0),
      open: perStatus.todo,
      in_progress: perStatus.in_progress,
      review: perStatus.review,
      completed: perStatus.completed,
    };

    const mappedRows = response.data.map((row) => ({
      ...row,
      createdBy: row.createdBy ?? "Unknown user",
      deadline: row.deadline?.slice(0, 10) ?? null,
    }));
    const isCompleteList = response.meta.total <= CLIENT_FILTER_LIMIT;

    initialData = {
      issues: mappedRows.slice(0, INITIAL_PAGE_SIZE),
      allIssues: isCompleteList ? mappedRows : undefined,
      total: response.meta.total,
      statusCounts,
      canDelete: response.meta.canDelete,
    };
  }

  return (
    <IssuesPageClient
      orgId={orgId}
      projectId={projectId}
      initialData={initialData}
    />
  );
}

export default function ProjectIssuesPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  return (
    <Suspense fallback={<IssuesPageSkeleton />}>
      <IssuesPageContent params={params} />
    </Suspense>
  );
}
