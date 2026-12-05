import { Inbox } from "lucide-react";
import { listDocuments } from "@/services/documents";
import { UploadDocumentButton } from "./upload-document-button";
import { DocumentCard } from "./documents/document-card";

export async function UploadedFilesContent({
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
    limit: 100,
  });

  const failedCount = items.filter((item) =>
    ["failed", "error"].includes(item.status.toLowerCase())
  ).length;

  return (
    <div className="flex w-full flex-col gap-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Uploaded files
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Documents uploaded to this project.
          </p>
        </div>
        <UploadDocumentButton orgId={orgId} projectId={projectId} />
      </header>

      {items.length === 0 ? (
        <section className="flex min-h-[360px] flex-col items-center justify-center rounded-2xl border border-dashed border-border/70 bg-card/40 px-6 text-center">
          <span className="mb-4 flex size-14 items-center justify-center rounded-2xl border border-border bg-muted/40 text-muted-foreground">
            <Inbox className="size-6" />
          </span>
          <h2 className="text-base font-semibold">No documents yet</h2>
          <p className="mt-1 max-w-sm text-sm leading-6 text-muted-foreground">
            Upload a document and it will show up here with its processing
            status.
          </p>
        </section>
      ) : (
        <section className="overflow-hidden rounded-2xl border border-border/70 bg-card">
          <div className="flex items-center justify-between gap-3 border-b border-border/70 px-5 py-4">
            <h2 className="text-sm font-semibold">Project documents</h2>
            <div className="flex items-center gap-2">
              {failedCount > 0 && (
                <span className="rounded-full border border-red-500/25 bg-red-500/10 px-2 py-0.5 text-xs font-medium text-red-400">
                  {failedCount} failed
                </span>
              )}
              <span className="text-xs text-muted-foreground">
                {items.length} {items.length === 1 ? "file" : "files"}
              </span>
            </div>
          </div>

          <ul className="flex flex-col gap-2.5 p-4">
            {items.map((item) => (
              <DocumentCard key={item.id} item={item} />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}