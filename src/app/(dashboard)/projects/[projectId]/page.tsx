import { ProjectDetails } from "./components/project-details";
import { UploadedDocuments } from "./components/uploaded-documents";
import { IssueBoard } from "./components/issue/issue-board";
import { getProjectById } from "./actions/action";
import { getSession } from "@/lib/session";
import { notFound } from "next/navigation";
import { DocumentRealtimeProvider } from "./components/documents/document-realtime-provider";

export const instant = false;

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const [{ projectId }, session] = await Promise.all([params, getSession()]);
  const orgId = session?.session?.activeOrganizationId;
  if (!orgId) {
    notFound();
  }

  const res = await getProjectById({ orgId, projectId });
  if (!res.success) {
    console.error(res.errormessage);
    notFound();
  }

  const project = res.data;

  return (
    <div className="flex w-full flex-col gap-5">
      <div className="grid w-full gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(280px,340px)] xl:items-stretch">
        <div className="min-w-0 xl:col-start-1 xl:row-start-1">
          <DocumentRealtimeProvider>
            <UploadedDocuments orgId={orgId} projectId={projectId} />
          </DocumentRealtimeProvider>
        </div>
        <div className="min-w-0 max-xl:order-first xl:col-start-2 xl:row-start-1">
          <ProjectDetails
            orgId={orgId}
            project={{
              id: project.id,
              name: project.name,
              slug: project.slug,
              status: project.status,
              description: project.description || "",
              createdBy: project.createdBy,
              memberRole: project.role,
            }}
          />
        </div>
      </div>
      <IssueBoard orgId={orgId} projectId={projectId} />
    </div>
  );
}
