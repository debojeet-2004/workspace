import { FileText, Inbox } from "lucide-react";
import { UploadDocumentButton } from "./upload-document-button";
import { getUploadedDocuments } from "../actions/action";

export async function UploadedDocuments({
  orgId,
  projectId,
}: {
  orgId: string;
  projectId: string;
}) {
  const { data: documents } = await getUploadedDocuments({ orgId, projectId });

  return (
    <section className="flex h-full min-h-[236px] min-w-0 flex-col rounded-2xl border border-border/70 bg-card shadow-sm">
      <div className="flex flex-col gap-3 border-b border-border/70 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-primary/80">
            Documentation
          </p>
          <h2 className="mt-1 text-lg font-semibold tracking-tight">
            Uploaded documents
          </h2>
        </div>
        {documents.length > 0 && (
          <UploadDocumentButton orgId={orgId} projectId={projectId} />
        )}
      </div>

      {documents.length === 0 ? (
        <div className="flex flex-1 min-h-40 flex-col items-center justify-center px-5 py-6 text-center">
          <span className="mb-3 flex size-12 items-center justify-center rounded-full border border-border bg-muted/40 text-muted-foreground">
            <Inbox className="size-5" />
          </span>
          <p className="text-sm font-medium">No documents uploaded</p>
          <p className="mt-1 max-w-xs text-xs leading-5 text-muted-foreground">
            Upload project requirements, plans, or reference files.
          </p>
          <div className="mt-4">
            <UploadDocumentButton orgId={orgId} projectId={projectId} />
          </div>
        </div>
      ) : (
        <div className="grid gap-3 p-4 sm:grid-cols-2 sm:p-5">
          {documents.map((document) => (
            <article
              key={document.id}
              className="flex min-w-0 items-center gap-3 rounded-xl border border-border/80 bg-background p-3"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/40 text-muted-foreground">
                <FileText className="size-4" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">
                  {document.fileName}
                </p>
                <p className="mt-0.5 truncate text-xs capitalize text-muted-foreground">
                  {document.currentStep.replaceAll("_", " ")}
                </p>
              </div>
              <span className="ml-auto shrink-0 rounded-full border border-border px-2 py-0.5 text-[10px] capitalize text-muted-foreground">
                {document.status}
              </span>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
