import { getSession } from "@/lib/session";
import { UploadedFilesContent } from "../components/uploaded-files-content";
import { notFound } from "next/navigation";
import { DocumentRealtimeProvider } from "../components/documents/document-realtime-provider";

export const instant = false;

export default async function UploadedFilesPage({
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
