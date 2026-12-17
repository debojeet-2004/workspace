import { Suspense } from "react";
import { getSession } from "@/lib/session";
import { Skeleton } from "@/components/ui/skeleton";
import { AvailableProjects } from "./components/available-projects";
import { WelcomeSection } from "./components/welcome-section";
import { AcceptInvitationDialog } from "./components/accept-invitation-dialog";
import { getMyInvitation } from "./action";

function AvailableProjectsSkeleton() {
  return (
    <section className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm sm:p-5">
      <div className="mb-4 flex min-h-9 items-center justify-between gap-3">
        <div className="space-y-1.5">
          <Skeleton className="h-5 w-36" />
          <Skeleton className="h-3.5 w-44" />
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, idx) => (
          <Skeleton key={idx} className="h-52 w-full rounded-2xl" />
        ))}
      </div>
    </section>
  );
}

function DashboardSkeleton() {
  return (
    <div className="flex w-full flex-col gap-5">
      <Skeleton className="h-32 w-full rounded-2xl" />
      <AvailableProjectsSkeleton />
    </div>
  );
}

async function DashboardBody({
  searchParams,
}: {
  searchParams: Promise<{ invitationId?: string }>;
}) {
  const [{ invitationId }, data] = await Promise.all([
    searchParams,
    getSession(),
  ]);

  const userName = data?.user?.name || "there";
  const orgId = data?.session?.activeOrganizationId;

  // Only load the invite when the URL has an invitationId.
  const invitation = invitationId ? await getMyInvitation(invitationId) : null;

  return (
    <div className="flex w-full flex-col gap-5">
      {invitation && !invitation.success && (
        <p
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {invitation.errormessage}
        </p>
      )}

      <WelcomeSection name={userName} />
      <Suspense fallback={<AvailableProjectsSkeleton />}>
        <AvailableProjects orgId={orgId!} />
      </Suspense>

      {invitation?.success && (
        <AcceptInvitationDialog
          invitationId={invitation.data.invitationId}
          projectName={invitation.data.projectName}
          invitedByName={invitation.data.invitedByName}
          role={invitation.data.role}
        />
      )}
    </div>
  );
}

export default function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ invitationId?: string }>;
}) {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardBody searchParams={searchParams} />
    </Suspense>
  );
}
