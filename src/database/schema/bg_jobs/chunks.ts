import {
  pgTable,
  uuid,
  text,
  integer,
  pgEnum,
  timestamp,
  jsonb,
  unique,
  index,
  check,
} from "drizzle-orm/pg-core";

import { vector } from "drizzle-orm/pg-core";
import { projects } from "../projects/projects";
import { sql } from "drizzle-orm";
import { documents } from "./documents";
import { githubRepos } from "../github/repositories";

export const sourceTypeEnum = pgEnum("source_type", ["document", "github"]);

export const kbChunks = pgTable(
  "kb_chunks",
  {
    id: uuid("id").notNull().primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    sourceType: sourceTypeEnum("source_type"),

    documentId: uuid("document_id").references(() => documents.id, {
      onDelete: "cascade",
    }),
    repoId: uuid("repo_id").references(() => githubRepos.id, {
      onDelete: "cascade",
    }),

    chunkIdx: integer("chunk_idx").notNull(),
    content: text("content").notNull(),
    embedding: vector("embedding", { dimensions: 1024 }),
    metadata: jsonb("metadata"),

    updatedAt: timestamp("updated_at").notNull().defaultNow(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    check(
      "kb_source_check",
      sql`
        (
          ${table.sourceType} = 'document'
          AND ${table.documentId} IS NOT NULL
          AND ${table.repoId} IS NULL
        )
        OR
        (
          ${table.sourceType} = 'github'
          AND ${table.repoId} IS NOT NULL
          AND ${table.documentId} IS NULL
        )
      `,
    ),
    unique("knowledge_document_chunk_unique").on(
      table.documentId,
      table.chunkIdx,
    ),

    unique("knowledge_repo_chunk_unique").on(table.repoId, table.chunkIdx),

    // index("knowledge_document_idx").on(table.documentId),
    // index("knowledge_repo_idx").on(table.repoId),
    index("knowledge_project_idx").on(table.projectId),
    index("embeddingIndex").using(
      "hnsw",
      table.embedding.op("vector_cosine_ops"),
    ),
  ],
);
