import { task, retry, logger } from "@trigger.dev/sdk";

import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";

import { eq } from "drizzle-orm";

import { db } from "../database/drizzle";
import { documents } from "../database/schema/bg_jobs/documents";

const s3Client = new S3Client({
  region: process.env.AWS_REGION ?? "ap-southeast-2",
});

const BUCKET = process.env.S3_BUCKET_NAME;

interface ExtractPayload {
  documentId: string;
  orgId: string;
  projectId: string;
  storagePath: string;
  fileType: string;
}

async function extractPdf(
  bytes: Uint8Array,
): Promise<{ text: string; pageCount: number }> {
  // Check the header BEFORE extracting, because unpdf detaches the buffer
  if (!Buffer.from(bytes.subarray(0, 1024)).includes("%PDF-")) {
    throw new Error("Uploaded file content is not a PDF");
  }

  const { extractText } = await import("unpdf");
  const data = await extractText(bytes);

  return {
    text: Array.isArray(data.text) ? data.text.join("\n") : data.text,
    pageCount: data.totalPages || 1,
  };
}

/**
 * Download file from S3 and extract its text.
 * Cleans up temporary binary data after extraction.
 */
async function downloadAndExtract(storagePath: string) {
  if (!BUCKET) throw new Error("S3_BUCKET_NAME is not configured");

  const response = await s3Client.send(
    new GetObjectCommand({ Bucket: BUCKET, Key: storagePath }),
  );
  if (!response.Body) throw new Error("S3 returned an empty response body");

  // Plain Uint8Array (what unpdf expects), no manual chunk joining or wiping
  const bytes = await response.Body.transformToByteArray();
  return extractPdf(bytes);
}

/**
 * Trigger.dev task: Extract text from uploaded documents.
 */
export const extractTextTask = task({
  id: "extract-text",

  run: async (payload: ExtractPayload) => {
    logger.info("Starting text extraction", {
      documentId: payload.documentId,
      storagePath: payload.storagePath,
    });

    await db
      .update(documents)
      .set({
        status: "processing",
        currentStep: "parsing",
        errorMessage: null,
      })
      .where(eq(documents.id, payload.documentId));

    try {
      const fileType = (payload.fileType.split(";", 1)[0] ?? "")
        .trim()
        .toLowerCase();
      if (fileType !== "application/pdf" && fileType !== "pdf") {
        throw new Error("Only PDF files are supported");
      }

      const extractedData = await retry.onThrow(
        async ({ attempt }) => {
          logger.info(`Extraction attempt ${attempt}`);
          return await downloadAndExtract(payload.storagePath);
        },
        {
          maxAttempts: 3,
          minTimeoutInMs: 3000,
        },
      );

      const nullByteCount = extractedData.text.match(/\u0000/g)?.length ?? 0;
      const extractedText = extractedData.text.replace(/\u0000/g, "");

      if (nullByteCount > 0) {
        logger.warn("Removed null bytes from extracted text", {
          documentId: payload.documentId,
          nullByteCount,
        });
      }

      // Save extracted text to database.
      await db
        .update(documents)
        .set({
          content: extractedText,
          pageCount: extractedData.pageCount,
          updatedAt: new Date(),
        })
        .where(eq(documents.id, payload.documentId));

      logger.info("Extraction Complete", {
        documentId: payload.documentId,
        pages: extractedData.pageCount,
      });

      return {
        text: extractedText,
        pageCount: extractedData.pageCount,
      };
    } catch (error) {
      logger.error("Extraction failed", {
        documentId: payload.documentId,
        error: error instanceof Error ? error.message : String(error),
      });

      await db
        .update(documents)
        .set({
          status: "failed",
          currentStep: "parsing",
          errorMessage:
            error instanceof Error ? error.message : "Unknown error",
          updatedAt: new Date(),
        })
        .where(eq(documents.id, payload.documentId));

      throw error;
    }
  },
});
