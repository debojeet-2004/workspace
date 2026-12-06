"use client";

import { FileText } from "lucide-react";
import type { docStatus, docStep } from "@/database/schema/bg_jobs/documents";
import { useRealtimeDocumentState } from "./documents/document-realtime-provider";

type DocumentStatus = (typeof docStatus.enumValues)[number];
type DocumentStep = (typeof docStep.enumValues)[number];

function getStatusStyles(status: DocumentStatus) {
  switch (status) {
    case "processed":
      return "border-emerald-500/20 bg-emerald-500/10 text-emerald-600";
    case "failed":
      return "border-red-500/20 bg-red-500/10 text-red-500";
    case "processing":
      return "border-blue-500/20 bg-blue-500/10 text-blue-500";
    default:
      return "border-border bg-muted/50 text-muted-foreground";
  }
}

function getStatusLabel(status: DocumentStatus) {
  if (status === "processed") return "Completed";
  return status;
}

export function UploadedDocumentRow({
  documentId,
  displayName,
  status,
  currentStep,
}: {
  documentId: string;
  displayName: string;
  status: DocumentStatus;
  currentStep: DocumentStep;
}) {
  const realtime = useRealtimeDocumentState(documentId, status, currentStep);

  return (
    <article className="group flex min-w-0 items-center gap-3 px-5 py-3.5 transition-colors hover:bg-muted/30">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border/70 bg-muted/40">
        <FileText className="size-[18px] text-muted-foreground" />
      </div>

      <div className="min-w-0 flex-1">
        <p
          title={displayName}
          className="truncate text-sm font-medium text-foreground"
        >
          {displayName}
        </p>

        <div className="mt-1 flex items-center gap-2">
          <span className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
            PDF
          </span>
          <span className="size-1 rounded-full bg-muted-foreground/50" />
          <span className="truncate text-xs capitalize text-muted-foreground">
            {realtime.currentStep.replaceAll("_", " ")}
          </span>
          {realtime.error && (
            <span
              className="truncate text-[10px] text-destructive"
              title={realtime.error.message}
            >
              Live updates unavailable
            </span>
          )}
        </div>
      </div>

      <span
        className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-medium capitalize ${getStatusStyles(realtime.status)}`}
      >
        {getStatusLabel(realtime.status).replaceAll("_", " ")}
      </span>
    </article>
  );
}
