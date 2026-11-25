import { task, logger } from "@trigger.dev/sdk";
import { eq, and, isNull } from "drizzle-orm";

import { db } from "@/database/drizzle";
import { documents } from "@/database/schema/bg_jobs/documents";
import { kbChunks } from "@/database/schema/bg_jobs/chunks";
import { getBatchTextEmbeddings } from "@/libs/embedding";

interface EmbedPayload {
  sourceType: "document" | "github";
  sourceId: string; // documentId or repoId
}

// Number of chunks processed in one iteration
const BATCH_SIZE = 50;

export const embedChunksTask = task({
  id: "embed-chunks",

  run: async (payload: EmbedPayload) => {
    logger.info("Starting chunk embedding", {
      sourceType: payload.sourceType,
      sourceId: payload.sourceId,
    });

    try {
      // Mark document as embedding
      if (payload.sourceType === "document") {
        await db
          .update(documents)
          .set({
            status: "processing",
            currentStep: "embedding",
            errorMessage: null,
          })
          .where(eq(documents.id, payload.sourceId));
      }

      // Find chunks that haven't been embedded yet
      const whereConditions = [
        eq(kbChunks.sourceType, payload.sourceType),
        isNull(kbChunks.embedding),
      ];

      if (payload.sourceType === "document") {
        whereConditions.push(eq(kbChunks.documentId, payload.sourceId));
        whereConditions.push(isNull(kbChunks.repoId));
      } else {
        whereConditions.push(isNull(kbChunks.documentId));
        whereConditions.push(eq(kbChunks.repoId, payload.sourceId));
      }

      const unembeddedChunks = await db
        .select({
          id: kbChunks.id,
          content: kbChunks.content,
          chunkIdx: kbChunks.chunkIdx,
        })
        .from(kbChunks)
        .where(and(...whereConditions));

      // No chunks to process
      if (unembeddedChunks.length === 0) {
        logger.info("No unembedded chunks found", {
          sourceType: payload.sourceType,
          sourceId: payload.sourceId,
        });

        if (payload.sourceType === "document") {
          await db
            .update(documents)
            .set({
              status: "processed",
              currentStep: "completed",
              updatedAt: new Date(),
            })
            .where(eq(documents.id, payload.sourceId));
        }

        return {
          success: true,
          sourceType: payload.sourceType,
          sourceId: payload.sourceId,
          embeddedCount: 0,
        };
      }

      let embeddedCount = 0;

      // Process chunks in batches
      for (let i = 0; i < unembeddedChunks.length; i += BATCH_SIZE) {
        const batch = unembeddedChunks.slice(i, i + BATCH_SIZE);

        logger.info("Generating batch embeddings", {
          batchNumber: Math.floor(i / BATCH_SIZE) + 1,
          batchSize: batch.length,
          totalChunks: unembeddedChunks.length,
        });

        // Generate Google embeddings for the chunk batch
        const embeddings = await getBatchTextEmbeddings(
          batch.map((chunk) => chunk.content),
          "document",
        );

        if (embeddings.length !== batch.length) {
          throw new Error(
            "Embedding count does not match the number of chunks",
          );
        }

        // Save embeddings to PostgreSQL
        const updatedIds = await Promise.all(
          batch.map(async (chunk, index) => {
            const embedding = embeddings[index];

            if (!embedding || embedding.length !== 1024) {
              throw new Error(
                `Invalid embedding dimensions for chunk ${chunk.id}`,
              );
            }

            const [updated] = await db
              .update(kbChunks)
              .set({
                embedding,
                updatedAt: new Date(),
              })
              .where(eq(kbChunks.id, chunk.id))
              .returning({ id: kbChunks.id });

            if (!updated) {
              throw new Error(
                `Failed to update embedding for chunk ${chunk.id}`,
              );
            }

            return updated.id;
          }),
        );

        embeddedCount += updatedIds.length;

        logger.info("Batch embeddings saved", {
          batchNumber: Math.floor(i / BATCH_SIZE) + 1,
          embeddedCount,
          totalChunks: unembeddedChunks.length,
        });
      }

      // Mark document as successfully processed
      if (payload.sourceType === "document") {
        await db
          .update(documents)
          .set({
            status: "processed",
            currentStep: "completed",
            updatedAt: new Date(),
          })
          .where(eq(documents.id, payload.sourceId));
      }

      logger.info("Chunk embedding completed", {
        sourceType: payload.sourceType,
        sourceId: payload.sourceId,
        embeddedCount,
      });

      return {
        success: true,
        sourceType: payload.sourceType,
        sourceId: payload.sourceId,
        embeddedCount,
      };
    } catch (error) {
      logger.error("Embedding failed", {
        sourceType: payload.sourceType,
        sourceId: payload.sourceId,
        error: error instanceof Error ? error.message : String(error),
      });

      // Mark document as failed
      if (payload.sourceType === "document") {
        await db
          .update(documents)
          .set({
            status: "failed",
            currentStep: "failed",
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
