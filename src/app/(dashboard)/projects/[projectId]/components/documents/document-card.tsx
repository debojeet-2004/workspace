"use client";

import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FileText,
  Loader2,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { docStatus, docStep } from "@/database/schema/bg_jobs/documents";
import { useRealtimeDocumentState } from "./document-realtime-provider";
import { DeleteDocumentButton } from "./delete-doc-button";

type DocumentStatus = (typeof docStatus.enumValues)[number];
type DocumentStep = (typeof docStep.enumValues)[number];

export type DocumentCardItem = {
  id: string;
  fileName: string;
  status: DocumentStatus;
  currentStep: DocumentStep;
  // Optional: shown only if your document record has them
  fileSize?: number | null;
  createdAt?: Date | string | null;
};

const STEP_LABELS: Record<DocumentStep, string> = {
  pending: "Pending",
  uploading: "Uploading",
  uploaded: "Uploaded",
  parsing: "Parsing",
  chunking: "Chunking",
  embedding: "Embedding",
  completed: "Completed",
  failed: "Failed",
};

type StatusKind = "completed" | "failed" | "processing" | "waiting";

const STATUS_STYLES: Record<
  StatusKind,
  { icon: LucideIcon; badge: string; spin?: boolean }
> = {
  completed: {
    icon: CheckCircle2,
    badge: "border-emerald-500/25 bg-emerald-500/10 text-emerald-400",
  },
  failed: {
    icon: AlertCircle,
    badge: "border-red-500/25 bg-red-500/10 text-red-400",
  },
  processing: {
    icon: Loader2,
    badge: "border-amber-500/25 bg-amber-500/10 text-amber-400",
    spin: true,
  },
  waiting: {
    icon: Clock,
    badge: "border-border bg-muted/50 text-muted-foreground",
  },
};

type DocumentPresentation = {
  label: string;
  detail: string;
  kind: StatusKind;
};

function getFailedPresentation(step: DocumentStep): DocumentPresentation {
  const failedDuringStep =
    step === "uploading" ||
    step === "parsing" ||
    step === "chunking" ||
    step === "embedding";

  return {
    label: "Failed",
    detail: failedDuringStep
      ? `Failed during ${STEP_LABELS[step].toLowerCase()}`
      : step === "uploaded"
        ? "Failed after upload"
        : "Processing failed",
    kind: "failed",
  };
}

function getDocumentPresentation(
  status: DocumentStatus,
  currentStep: DocumentStep,
): DocumentPresentation {
  if (status === "failed" || currentStep === "failed") {
    return getFailedPresentation(currentStep);
  }

  if (status === "processed" || currentStep === "completed") {
    return {
      label: STEP_LABELS.completed,
      detail: "Ready to use",
      kind: "completed",
    };
  }

  if (currentStep === "pending") {
    return {
      label: STEP_LABELS.pending,
      detail: "Waiting to upload",
      kind: "waiting",
    };
  }

  if (currentStep === "uploaded") {
    return {
      label: STEP_LABELS.uploaded,
      detail: "Waiting for processing",
      kind: "waiting",
    };
  }

  return {
    label: STEP_LABELS[currentStep],
    detail: "",
    kind: "processing",
  };
}

// "resume_2741870e-e2d1-4396-a94a-7dced9e41b71_6731.pdf" -> "resume.pdf"
function getDisplayName(fileName: string) {
  return fileName.replace(
    /_[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}.*?(\.[a-z0-9]{2,5})?$/i,
    "$1",
  );
}

function getExtension(fileName: string) {
  const dot = fileName.lastIndexOf(".");
  if (dot === -1 || dot === fileName.length - 1) return null;
  return fileName.slice(dot + 1, dot + 6).toUpperCase();
}

function formatSize(bytes?: number | null) {
  if (!bytes) return null;
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(date?: Date | string | null) {
  if (!date) return null;
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return null;
  return new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(d);
}

/**
 * Renders one uploaded document. Must be placed inside a <ul>.
 */
export function DocumentCard({
  item,
  projectId,
}: {
  item: DocumentCardItem;
  projectId: string;
}) {
  const realtime = useRealtimeDocumentState(
    item.id,
    item.status,
    item.currentStep,
  );
  const presentation = getDocumentPresentation(
    realtime.status,
    realtime.currentStep,
  );
  const kind = presentation.kind;
  const status = STATUS_STYLES[kind];
  const StatusIcon = status.icon;

  const displayName = getDisplayName(item.fileName);
  const ext = getExtension(item.fileName);
  const meta = [
    presentation.detail,
    formatSize(item.fileSize),
    formatDate(item.createdAt),
    realtime.error ? "Live updates unavailable" : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <li
      className={cn(
        "flex items-center gap-4 rounded-xl border bg-background px-4 py-3 transition-colors hover:bg-muted/30",
        kind === "failed" ? "border-red-500/25" : "border-border/70",
      )}
    >
      <div className="relative flex size-11 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/40 text-muted-foreground">
        <FileText className="size-5" />
        {ext && (
          <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 rounded bg-foreground px-1 text-[9px] font-semibold leading-4 text-background">
            {ext}
          </span>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium" title={item.fileName}>
          {displayName}
        </p>
        {meta && (
          <p
            className={cn(
              "mt-0.5 truncate text-xs",
              kind === "failed" ? "text-red-400/90" : "text-muted-foreground",
            )}
          >
            {meta}
          </p>
        )}
      </div>

      <span
        className={cn(
          "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium",
          status.badge,
        )}
        aria-label={`Document status: ${presentation.label}`}
      >
        <StatusIcon
          className={cn("size-3.5", status.spin && "motion-safe:animate-spin")}
        />
        {presentation.label}
      </span>

      <DeleteDocumentButton
        documentId={item.id}
        fileName={displayName}
        projectId={projectId}
      />
    </li>
  );
}
