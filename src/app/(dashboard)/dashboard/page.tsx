import { getCurrentUser, getSession } from "@/lib/session";
import { AvailableProjects } from "./components/available-projects";
import { WelcomeSection } from "./components/welcome-section";
import { AcceptInvitationDialog } from "./components/accept-invitation-dialog";
import { getMyInvitation } from "./action";

// Only Instant Navigation validation is skipped for this page.
export const instant = false;

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ invitationId?: string }>;
}) {
  const { invitationId } = await searchParams;
  const data = await getSession();
  const user = await getCurrentUser();

  const userName = user?.name || "there";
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
      <AvailableProjects orgId={orgId!} />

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