import { db } from "@/database/drizzle";
import { documents } from "@/database/schema";
import { and, eq, isNull } from "drizzle-orm";



type DocStatus = "pending" | "processing" | "processed" | "failed";
type DocStep =
  | "pending"
  | "uploading"
  | "uploaded"
  | "parsing"
  | "chunking"
  | "embedding"
  | "completed"
  | "failed";

/** Create a document record with processing + uploading status. */
export const createDocument = async (params: {
  orgId: string;
  projectId: string;
  uploadedBy: string;
  fileName: string;
  fileType: string;
  storagePath: string;
  status?: DocStatus;
  currentStep?: DocStep;
}) => {
  const [doc] = await db
    .insert(documents)
    .values({
      orgId: params.orgId,
      projectId: params.projectId,
      uploadedBy: params.uploadedBy,
      fileName: params.fileName,
      fileType: params.fileType,
      storagePath: params.storagePath,
      status: params.status ?? "processing",
      currentStep: params.currentStep ?? "uploading",
    })
    .returning();

  return doc;
};


/** List documents for a project, paginated. */
export const getDocuments = async (params: {
  orgId: string;
  projectId: string;
  page: number;
  limit: number;
}) => {
  const { orgId, projectId, page, limit } = params;
  const offset = (page - 1) * limit;

  const rows = await db
    .select({
      id: documents.id,
      fileName: documents.fileName,
      status: documents.status,
      currentStep: documents.currentStep,
      uploadedBy: documents.uploadedBy,
      updatedAt: documents.updatedAt,
    })
    .from(documents)
    .where(
      and(
        eq(documents.projectId, projectId),
        eq(documents.orgId, orgId),
        isNull(documents.deletedAt),
      ),
    )
    .orderBy(documents.createdAt)
    .limit(limit + 1)
    .offset(offset);

  const hasMore = rows.length > limit;

  return {
    items: hasMore ? rows.slice(0, limit) : rows,
    hasMore,
  };
};

/** Single document by ID, scoped to org + project. */
export const getDocumentById = async (
  documentId: string,
  orgId: string,
  projectId: string,
) => {
  const [doc] = await db
    .select()
    .from(documents)
    .where(
      and(
        eq(documents.id, documentId),
        eq(documents.projectId, projectId),
        eq(documents.orgId, orgId),
        isNull(documents.deletedAt),
      ),
    )
    .limit(1);

  return doc;
};


/** Update document status and current step. */
export const updateDocumentStatus = async (
  documentId: string,
  projectId: string,
  orgId: string,
  updates: {
    status?: DocStatus;
    currentStep?: DocStep;
    fileSize?: number;
    triggerId?: string;
  },
) => {
  const [doc] = await db
    .update(documents)
    .set({
      ...(updates.status !== undefined && { status: updates.status }),
      ...(updates.currentStep !== undefined && {
        currentStep: updates.currentStep,
      }),
      ...(updates.fileSize !== undefined && { fileSize: updates.fileSize }),
      ...(updates.triggerId !== undefined && { triggerId: updates.triggerId }),
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(documents.id, documentId),
        eq(documents.projectId, projectId),
        eq(documents.orgId, orgId),
        isNull(documents.deletedAt),
      ),
    )
    .returning();

  return doc;
};


/** Soft delete a document when the requesting user is its uploader. */
export const deleteDocument = async (documentId: string, userId: string) => {
  const [doc] = await db
    .update(documents)
    .set({ deletedAt: new Date(), updatedAt: new Date() })
    .where(
      and(
        eq(documents.id, documentId),
        eq(documents.uploadedBy, userId),
        isNull(documents.deletedAt),
      ),
    )
    .returning({ id: documents.id });

  return doc;
};