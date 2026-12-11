import { getSession } from "@/lib/session";
import { getprojectMembers } from "./action";
import { MembersPageClient } from "./components/members-page-client";
import { redirect } from "next/navigation";

export const instant = false;

export default async function ProjectMembersPage({
  params,
}: {
  params: Promise<{
    projectId: string;
  }>;
}) {
  const data = await getSession();
  const orgId = data?.session.activeOrganizationId;
  if (!orgId) {
    redirect("/");
  }
  const { projectId } = await params;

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
