import { task, logger } from "@trigger.dev/sdk";
import { eq } from "drizzle-orm";

import { db } from "../database/drizzle.ts";
import { documents } from "../database/schema/bg_jobs/documents.ts";
import { kbChunks } from "../database/schema/bg_jobs/chunks.ts";

interface ChunkPayload {
  sourceType: "document" | "github";
  sourceId: string;
  projectId: string;
  text?: string; // passed from processdoc (extracted text)
}

const CHUNK_SIZE = 1000;
const OVERLAP = 200;

function chunkText(
  text: string,
  chunkSize = CHUNK_SIZE,
  overlap = OVERLAP,
): Array<{ content: string; chunkIdx: number }> {
  const chunks: Array<{ content: string; chunkIdx: number }> = [];
  let start = 0;
  let idx = 0;

  while (start < text.length) {
    const end = Math.min(start + chunkSize, text.length);
    chunks.push({ content: text.slice(start, end), chunkIdx: idx });

    if (end >= text.length) break;

    start = end - overlap;
    if (start < 0) start = 0;
    idx++;
  }

  return chunks;
}

export const chunkTextTask = task({
  id: "chunk-text",
  run: async (payload: ChunkPayload) => {
    logger.info("Starting chunking", {
      documentId: payload.sourceId,
      sourceType: payload.sourceType,
    });

    // Mark document as chunking
    if (payload.sourceType === "document" && payload.sourceId) {
      await db
        .update(documents)
        .set({
          status: "processing",
          currentStep: "chunking",
          errorMessage: null,
        })
        .where(eq(documents.id, payload.sourceId));
    }

    try {
      let text = payload.text;

      // If no text passed directly, read from documents table
      if (!text && payload.sourceType === "document" && payload.sourceId) {
        const [doc] = await db
          .select({ content: documents.content })
          .from(documents)
          .where(eq(documents.id, payload.sourceId));
        text = doc?.content ?? "";
      }

      // will think of this check further
      if (!text) {
        throw new Error("No valid text content to chunk");
      }

      // Chunk the text
      const docChunks = chunkText(text);

      // Insert chunks into kb_chunks
      const insertedChunks = [];
      for (const chunk of docChunks) {
        const [inserted] = await db
          .insert(kbChunks)
          .values({
            projectId: payload.projectId,
            sourceType: payload.sourceType,
            documentId:
              payload.sourceType === "document" ? payload.sourceId : null,
            repoId: payload.sourceType === "github" ? payload.sourceId : null,
            chunkIdx: chunk.chunkIdx,
            content: chunk.content,
          })
          .returning();
        insertedChunks.push(inserted);
      }

      await db
        .update(documents)
        .set({
          chunkCount: insertedChunks.length,
          updatedAt: new Date(),
        })
        .where(eq(documents.id, payload.sourceId));

      logger.info("Chunking done", {
        documentId: payload.sourceId,
        totalChunks: insertedChunks.length,
      });

      return {
        success: true,
        documentId: payload.sourceId,
        chunkCount: insertedChunks.length,
        chunkIds: insertedChunks.map((c) => c.id),
        chunks: insertedChunks.map((c, i) => ({
          id: c.id,
          content: c.content,
          chunkIndex: i,
        })),
      };
    } catch (error) {
      logger.error("Chunking failed", {
        documentId: payload.sourceId,
        error: error instanceof Error ? error.message : String(error),
      });

      if (payload.sourceType === "document" && payload.sourceId) {
        await db
          .update(documents)
          .set({
            status: "failed",
            currentStep: "chunking",
            errorMessage:
              error instanceof Error ? error.message : "Unknown error",
            updatedAt: new Date(),
          })
          .where(eq(documents.id, payload.sourceId));
      }

      throw error;
    }
  },
});
