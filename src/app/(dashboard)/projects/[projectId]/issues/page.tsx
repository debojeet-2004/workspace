import { getSession } from "@/lib/session";
import { notFound } from "next/navigation";
import { IssuesPageClient } from "./components/issues-page-client";

export const instant = false;

export default async function ProjectIssuesPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const [{ projectId }, session] = await Promise.all([params, getSession()]);
  const orgId = session?.session?.activeOrganizationId;

  if (!orgId) {
    notFound();
  }

  return <IssuesPageClient orgId={orgId} projectId={projectId} />;
}
