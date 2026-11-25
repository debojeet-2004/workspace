import { embed, embedMany } from "ai";
import { GoogleEmbeddingModel } from "./model.ts";

type EmbeddingInputType = "document" | "query";

const EMBEDDING_DIMENSIONS = 1024;

const getTaskType = (inputType: EmbeddingInputType) =>
  inputType === "query" ? "RETRIEVAL_QUERY" : "RETRIEVAL_DOCUMENT";

const getGoogleOptions = (inputType: EmbeddingInputType) => ({
  google: {
    outputDimensionality: EMBEDDING_DIMENSIONS,
    taskType: getTaskType(inputType),
  },
});

export const getTextEmbedding = async (
  text: string,
  inputType: EmbeddingInputType = "document",
): Promise<number[]> => {
  const { embedding } = await embed({
    model: GoogleEmbeddingModel,
    value: text,
    providerOptions: getGoogleOptions(inputType),
  });

  return embedding;
};

export const getBatchTextEmbeddings = async (
  requests: string[],
  inputType: EmbeddingInputType = "document",
): Promise<number[][]> => {
  if (requests.length === 0) return [];

  const { embeddings } = await embedMany({
    model: GoogleEmbeddingModel,
    values: requests,
    maxRetries: 2,
    maxParallelCalls: 3,
    providerOptions: getGoogleOptions(inputType),
  });

  if (embeddings.length !== requests.length) {
    throw new Error("Embedding count does not match the number of inputs");
  }

  return embeddings;
};

export const getQueryEmbedding = async (query: string): Promise<number[]> => {
  return getTextEmbedding(query, "query");
};
