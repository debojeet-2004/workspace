import { getCurrentUser, getSession } from "@/lib/session";
import { AvailableProjects } from "./components/available-projects";
import { WelcomeSection } from "./components/welcome-section";

// Only Instant Navigation validation is skipped for this page.
export const instant = false;

export default async function DashboardPage() {
  const data = await getSession();
  const user = await getCurrentUser();

  // console.log("DashboardPage session:", data);

  const userName = user?.name || "there";
  const userId = user?.id;
  const orgId = data?.session?.activeOrganizationId;

  return (
    <div className="flex w-full flex-col gap-5">
      <WelcomeSection name={userName} />
      <AvailableProjects orgId={orgId!} userId={userId!} />
    </div>
  );
}
