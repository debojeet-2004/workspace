import { FileText, Inbox } from "lucide-react";
import { getUploadedDocuments } from "../actions/action";
import { UploadDocumentButton } from "./upload-document-button";

export async function UploadedFilesContent({
  orgId,
  projectId,
}: {
  orgId: string;
  projectId: string;
}) {
  const { data: documents } = await getUploadedDocuments({ orgId, projectId });

  return (
    <div className="flex w-full flex-col gap-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-primary/80">
            Project library
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">
            Uploaded files
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Documents uploaded to this project.
          </p>
        </div>
        <UploadDocumentButton orgId={orgId} projectId={projectId} />
      </header>

      {documents.length === 0 ? (
        <section className="flex min-h-[360px] flex-col items-center justify-center rounded-2xl border border-dashed border-border/70 bg-card/40 px-6 text-center">
          <span className="mb-4 flex size-14 items-center justify-center rounded-2xl border border-border bg-muted/40 text-muted-foreground">
            <Inbox className="size-6" />
          </span>
          <h2 className="text-base font-semibold">No documents available</h2>
          <p className="mt-1 max-w-sm text-sm leading-6 text-muted-foreground">
            Files uploaded to this project will appear here.
          </p>
        </section>
      ) : (
        <section className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm">
          <div className="flex items-center justify-between border-b border-border/70 px-5 py-4">
            <h2 className="text-sm font-semibold">Project documents</h2>
            <span className="text-xs text-muted-foreground">
              {documents.length} {documents.length === 1 ? "file" : "files"}
            </span>
          </div>
          <div className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-3">
            {documents.map((document) => (
              <article
                key={document.id}
                className="flex min-w-0 items-center gap-3 rounded-xl border border-border/80 bg-background p-3"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-primary/15 bg-primary/[0.06] text-primary">
                  <FileText className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {document.fileName}
                  </p>
                  <p className="mt-0.5 truncate text-xs capitalize text-muted-foreground">
                    {document.currentStep.replaceAll("_", " ")}
                  </p>
                </div>
                <span className="shrink-0 rounded-full border border-border px-2 py-0.5 text-[10px] capitalize text-muted-foreground">
                  {document.status}
                </span>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
