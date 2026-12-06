import { schemaTask, logger, metadata } from "@trigger.dev/sdk";
import { z } from "zod";
import { eq } from "drizzle-orm";

import { db } from "../database/drizzle";
import { documents } from "../database/schema/bg_jobs/documents";
import { extractTextTask as extractTask } from "./extract";
import { chunkTextTask as chunkTask } from "./chunk";
import { embedChunksTask as embedTask } from "./embed";

export const ProcessDocumentSchema = z.object({
  documentId: z.string(),
  orgId: z.string(),
  projectId: z.string(),
  storagePath: z.string(),
  fileType: z.string(), // pdf | docx | txt | md
});

export type ProcessDocumentPayload = z.infer<typeof ProcessDocumentSchema>;

export const processDocumentWorkflow = schemaTask({
  id: "process-doc",
  schema: ProcessDocumentSchema,

  run: async (payload) => {
    let currentStep: "parsing" | "chunking" | "embedding" = "parsing";

    try {
      // =========================
      // 1️⃣ EXTRACT
      // =========================
      currentStep = "parsing";
      metadata
        .set("documentStatus", "processing")
        .set("currentStep", currentStep);

      const extractRes = await extractTask
        .triggerAndWait({
          documentId: payload.documentId,
          orgId: payload.orgId,
          projectId: payload.projectId,
          storagePath: payload.storagePath,
          fileType: payload.fileType,
        })
        .unwrap();

      logger.info("Extract step complete", {
        documentId: payload.documentId,
        pageCount: extractRes.pageCount,
      });

      // =========================
      // 2️⃣ CHUNK
      // =========================
      currentStep = "chunking";
      metadata.set("currentStep", currentStep);

      const chunkRes = await chunkTask
        .triggerAndWait({
          sourceType: "document",
          sourceId: payload.documentId,
          projectId: payload.projectId,
          text: extractRes.text,
        })
        .unwrap();

      logger.info("Chunk step complete", {
        documentId: payload.documentId,
        chunkCount: chunkRes.chunkCount,
      });

      // =========================
      // 3️⃣ EMBED
      // =========================
      currentStep = "embedding";
      metadata.set("currentStep", currentStep);

      await embedTask
        .triggerAndWait({
          sourceType: "document",
          sourceId: payload.documentId,
        })
        .unwrap();

      logger.info("Embed step complete", {
        documentId: payload.documentId,
      });

      // =========================
      // DONE
      // =========================
      metadata
        .set("documentStatus", "processed")
        .set("currentStep", "completed");

      return {
        success: true,
        documentId: payload.documentId,
        step: "completed",
      };
    } catch (error) {
      logger.error("process-doc pipeline failed", {
        documentId: payload.documentId,
        error: error instanceof Error ? error.message : String(error),
      });

      metadata.set("documentStatus", "failed").set("currentStep", currentStep);

      await db
        .update(documents)
        .set({
          status: "failed",
          currentStep,
          errorMessage:
            error instanceof Error ? error.message : "Unknown error",
          updatedAt: new Date(),
        })
        .where(eq(documents.id, payload.documentId));

      return {
        success: false,
        documentId: payload.documentId,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  },
});
