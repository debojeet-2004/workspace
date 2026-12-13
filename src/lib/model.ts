import { createGoogleGenerativeAI } from "@ai-sdk/google";

export const google = createGoogleGenerativeAI({
  apiKey: process.env.GOOGLE_API_KEY,
});

// 🔹 Primary LLM (chat / generation)
// export const BasicModel = google("gemini-2.5-flash");
export const BaseModel = google("gemini-3.5-flash-lite");
// export const BaseModel = google("gemini-3.8-flash");

// Embedding model
export const EmbeddingModel = google.embedding("gemini-embedding-2");

// 🔹 Embedding Model (IMPORTANT for RAG)
export const GoogleEmbeddingModel = EmbeddingModel;
// // export const EmbeddingModel2 = google.embedding("gemini-embedding-001");

// // 🔹 (Optional) Large embedding (Gemini currently has one main good model)
export const LargeEmbeddingModel = GoogleEmbeddingModel;

// // 🔹 Image generation (optional)
// export const IMAGE_GENERATOR_MODEL = google.image("imagen-3.0-generate-002");
