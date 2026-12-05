"use server";

import { getSignedUrlService, markDocUploadedService, uploadDocumentToS3Service } from "@/services/documents";
import { failure, handleActionError, success } from "@/services/utility";

export async function uploadDocumentAction(input: {
  orgId: string;
  projectId: string;
  filename: string;
  file: File;
}) {
  try {
    // 1. Generate signed URL
    const upload = await getSignedUrlService({
      orgId: input.orgId,
      projectId: input.projectId,
      fileName: input.filename,
      fileType: "application/pdf",
    });

    if (!upload.success) {
      return failure(upload.errormessage);
    }

    // 2. Upload file to S3
    const uploaded = await uploadDocumentToS3Service({
      signedUrl: upload.data.url,
      file: input.file,
      fileType: "application/pdf",
    });

    if (!uploaded.success) {
      return failure(uploaded.errormessage);
    }

    // 3. Mark document as uploaded
    const completion = await markDocUploadedService({
      orgId: input.orgId,
      projectId: input.projectId,
      documentId: upload.data.docId,
    });

    if (!completion.success) {
      return failure(completion.errormessage);
    }

    return success({
      document: completion.data.document,
      message: "Document uploaded successfully.",
    });

  } catch (error) {
    return handleActionError(
      "uploadDocumentAction",
      error,
      "Unable to upload document.",
    );
  }
}