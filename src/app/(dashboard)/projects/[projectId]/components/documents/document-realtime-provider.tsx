"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useRealtimeRun } from "@trigger.dev/react-hooks";
import type { docStatus, docStep } from "@/database/schema/bg_jobs/documents";

type DocumentStatus = (typeof docStatus.enumValues)[number];
type DocumentStep = (typeof docStep.enumValues)[number];

type DocumentRunHandle = {
  id: string;
  publicAccessToken: string;
};

type DocumentRealtimeContextValue = {
  runHandles: Record<string, DocumentRunHandle>;
  registerRun: (documentId: string, handle: DocumentRunHandle) => void;
};

const DocumentRealtimeContext =
  createContext<DocumentRealtimeContextValue | null>(null);

const DOCUMENT_STATUSES: Record<DocumentStatus, true> = {
  pending: true,
  processing: true,
  processed: true,
  failed: true,
};

const DOCUMENT_STEPS: Record<DocumentStep, true> = {
  pending: true,
  uploading: true,
  uploaded: true,
  parsing: true,
  chunking: true,
  embedding: true,
  completed: true,
  failed: true,
};

function isDocumentStatus(value: unknown): value is DocumentStatus {
  return (
    typeof value === "string" &&
    Object.prototype.hasOwnProperty.call(DOCUMENT_STATUSES, value)
  );
}

function isDocumentStep(value: unknown): value is DocumentStep {
  return (
    typeof value === "string" &&
    Object.prototype.hasOwnProperty.call(DOCUMENT_STEPS, value)
  );
}

export function DocumentRealtimeProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [runHandles, setRunHandles] = useState<
    Record<string, DocumentRunHandle>
  >({});

  const registerRun = useCallback(
    (documentId: string, handle: DocumentRunHandle) => {
      setRunHandles((current) => ({ ...current, [documentId]: handle }));
    },
    [],
  );

  const value = useMemo(
    () => ({ runHandles, registerRun }),
    [runHandles, registerRun],
  );

  return (
    <DocumentRealtimeContext.Provider value={value}>
      {children}
    </DocumentRealtimeContext.Provider>
  );
}

function useDocumentRealtimeContext() {
  const context = useContext(DocumentRealtimeContext);
  if (!context) {
    throw new Error(
      "Document realtime components must be inside DocumentRealtimeProvider.",
    );
  }
  return context;
}

export function useRegisterDocumentRun() {
  return useDocumentRealtimeContext().registerRun;
}

export function useRealtimeDocumentState(
  documentId: string,
  initialStatus: DocumentStatus,
  initialStep: DocumentStep,
) {
  const { runHandles } = useDocumentRealtimeContext();
  const handle = runHandles[documentId];

  const { run, error } = useRealtimeRun(handle?.id, {
    accessToken: handle?.publicAccessToken,
    enabled: Boolean(handle),
    skipColumns: ["payload", "output"],
  });

  const realtimeStatus = run?.metadata?.documentStatus;
  const realtimeStep = run?.metadata?.currentStep;

  return {
    status: isDocumentStatus(realtimeStatus) ? realtimeStatus : initialStatus,
    currentStep: isDocumentStep(realtimeStep) ? realtimeStep : initialStep,
    error,
  };
}
