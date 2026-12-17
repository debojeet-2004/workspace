import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { getSession } from "@/lib/session";
import { DocumentRealtimeProvider } from "../components/documents/document-realtime-provider";
import { UploadedFilesContent } from "../components/uploaded-files-content";

function UploadedFilesSkeleton() {
  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <Skeleton className="h-7 w-40" />
          <Skeleton className="h-4 w-56" />
        </div>
        <Skeleton className="h-9 w-36 rounded-xl" />
      </div>
      <Skeleton className="h-80 w-full rounded-2xl" />
    </div>
  );
}

async function UploadedFilesBody({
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
    <DocumentRealtimeProvider>
      <UploadedFilesContent orgId={orgId} projectId={projectId} />
    </DocumentRealtimeProvider>
  );
}

export default function UploadedFilesPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  return (
    <Suspense fallback={<UploadedFilesSkeleton />}>
      <UploadedFilesBody params={params} />
    </Suspense>
  );
}
