import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { getSession } from "@/lib/session";
import { getprojectMembers } from "./action";
import { MembersPageClient } from "./components/members-page-client";

function MembersSkeleton() {
  return (
    <div className="mx-auto flex w-full flex-col gap-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <Skeleton className="h-16 w-72 rounded-2xl" />
        <Skeleton className="h-10 w-36 rounded-xl" />
      </div>
      <Skeleton className="h-10 w-56 rounded-xl" />
      <Skeleton className="h-96 w-full rounded-2xl" />
    </div>
  );
}

async function MembersContent({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const [data, { projectId }] = await Promise.all([getSession(), params]);
  const orgId = data?.session.activeOrganizationId;
  if (!orgId) {
    redirect("/");
  }

  const response = await getprojectMembers(orgId, projectId);
  if (!response.success) {
    return <div>Failed to load project members.</div>;
  }

  return (
    <MembersPageClient
      orgId={orgId}
      projectId={projectId}
      members={response.data}
    />
  );
}

export default function ProjectMembersPage({
  params,
}: {
  params: Promise<{
    projectId: string;
  }>;
}) {
  return (
    <Suspense fallback={<MembersSkeleton />}>
      <MembersContent params={params} />
    </Suspense>
  );
}
