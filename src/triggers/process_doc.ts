import { schemaTask, logger } from "@trigger.dev/sdk";
import { z } from "zod";
import { eq } from "drizzle-orm";

import { db } from "../database/drizzle.ts";
import { documents } from "../database/schema/bg_jobs/documents.ts";
import { extractTextTask as extractTask } from "./extract.ts";
import { chunkTextTask as chunkTask } from "./chunk.ts";
import { embedChunksTask as embedTask } from "./embed.ts";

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
