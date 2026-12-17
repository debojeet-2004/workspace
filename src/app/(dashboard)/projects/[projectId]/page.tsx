import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { getSession } from "@/lib/session";
import { getProjectById } from "./actions/action";
import { DocumentRealtimeProvider } from "./components/documents/document-realtime-provider";
import { IssueBoard } from "./components/issue/issue-board";
import { ProjectDetails } from "./components/project-details";
import { UploadedDocuments } from "./components/uploaded-documents";

function ProjectDetailsSkeleton() {
  return <Skeleton className="h-56 w-full rounded-2xl" />;
}

function DocumentsSkeleton() {
  return <Skeleton className="h-56 w-full rounded-2xl" />;
}

function IssueBoardSkeleton() {
  return <Skeleton className="h-96 w-full rounded-2xl" />;
}

function ProjectPageSkeleton() {
  return (
    <div className="flex w-full flex-col gap-5">
      <div className="grid w-full gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(280px,340px)] xl:items-stretch">
        <div className="min-w-0 xl:col-start-1 xl:row-start-1">
          <DocumentsSkeleton />
        </div>
        <div className="min-w-0 max-xl:order-first xl:col-start-2 xl:row-start-1">
          <ProjectDetailsSkeleton />
        </div>
      </div>
      <IssueBoardSkeleton />
    </div>
  );
}

async function ProjectDetailsCard({
  orgId,
  projectId,
}: {
  orgId: string;
  projectId: string;
}) {
  const res = await getProjectById({ orgId, projectId });
  if (!res.success) {
    console.error(res.errormessage);
    notFound();
  }

  const project = res.data;

  return (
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
  );
}

async function ProjectPageContent({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const [{ projectId }, session] = await Promise.all([params, getSession()]);
  const orgId = session?.session?.activeOrganizationId;
  if (!orgId) {
    notFound();
  }

  return (
    <div className="flex w-full flex-col gap-5">
      <div className="grid w-full gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(280px,340px)] xl:items-stretch">
        <div className="min-w-0 xl:col-start-1 xl:row-start-1">
          <Suspense fallback={<DocumentsSkeleton />}>
            <DocumentRealtimeProvider>
              <UploadedDocuments orgId={orgId} projectId={projectId} />
            </DocumentRealtimeProvider>
          </Suspense>
        </div>
        <div className="min-w-0 max-xl:order-first xl:col-start-2 xl:row-start-1">
          <Suspense fallback={<ProjectDetailsSkeleton />}>
            <ProjectDetailsCard orgId={orgId} projectId={projectId} />
          </Suspense>
        </div>
      </div>
      <Suspense fallback={<IssueBoardSkeleton />}>
        <IssueBoard orgId={orgId} projectId={projectId} />
      </Suspense>
    </div>
  );
}

export default function ProjectPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  return (
    <Suspense fallback={<ProjectPageSkeleton />}>
      <ProjectPageContent params={params} />
    </Suspense>
  );
}
