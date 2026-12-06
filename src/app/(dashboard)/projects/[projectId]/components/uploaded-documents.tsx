import { FileText, Inbox } from "lucide-react";
import { UploadDocumentButton } from "./upload-document-button";
import { listDocuments } from "@/services/documents";
import Link from "next/link";
import { UploadedDocumentRow } from "./uploaded-document-row";

function getDisplayFilename(filename: string) {
  // Remove the S3-generated suffix:
  // _userId_shortUuid_YYYY-MM-DD
  return filename.replace(
    /_[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}_[0-9a-f]{8}_\d{4}-\d{2}-\d{2}(?=\.|$)/i,
    "",
  );
}

export async function UploadedDocuments({
  orgId,
  projectId,
}: {
  orgId: string;
  projectId: string;
}) {
  const { items } = await listDocuments({
    orgId,
    projectId,
    page: 1,
    limit: 3,
  });

  const documents = items ?? [];

  return (
    <section className="flex h-full min-w-0 flex-col rounded-2xl border border-border/70 bg-card shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-border/70 px-5 py-4">
        <div>
          <div className="flex items-center gap-2">
            <FileText className="size-4 text-primary" />
            <h2 className="text-sm font-semibold">Project documents</h2>
            <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
              {documents.length}
            </span>
          </div>

          <p className="mt-1 text-xs text-muted-foreground">
            Documents and resources uploaded to this project.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={`/projects/${projectId}/uploadedfiles`}
            className="rounded-lg border border-border px-3 py-2 text-xs font-medium transition-colors hover:bg-muted"
          >
            See all
          </Link>

          <UploadDocumentButton orgId={orgId} projectId={projectId} />
        </div>
      </div>

      {/* Empty State */}
      {documents.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center px-5 py-10 text-center">
          <div className="mb-3 flex size-12 items-center justify-center rounded-xl border border-border bg-muted/40">
            <Inbox className="size-5 text-muted-foreground" />
          </div>

          <p className="text-sm font-medium">No documents yet</p>

          <p className="mt-1 max-w-xs text-xs leading-5 text-muted-foreground">
            Upload project requirements, plans, and reference documents to keep
            everything in one place.
          </p>
        </div>
      ) : (
        /* Document List */
        <div className="divide-y divide-border/60">
          {documents.map((document) => (
            <UploadedDocumentRow
              key={document.id}
              documentId={document.id}
              displayName={getDisplayFilename(document.fileName)}
              status={document.status}
              currentStep={document.currentStep}
            />
          ))}
        </div>
      )}
    </section>
  );
}
