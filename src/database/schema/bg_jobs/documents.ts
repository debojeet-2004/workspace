import {
  index,
  pgTable,
  uuid,
  text,
  pgEnum,
  timestamp,
  foreignKey,
  integer,
} from "drizzle-orm/pg-core";

import { projects } from "../projects/projects";
import { users } from "../users/users";

export const docStatus = pgEnum("doc_status", [
  "pending",
  "processing",
  "processed",
  "failed",
]);

export const docStep = pgEnum("doc_step", [
  "pending",
  "uploading",
  "uploaded",
  "parsing",
  "chunking",
  "embedding",
  "completed",
  "failed",
]);

export const documents = pgTable(
  "documents",
  {
    id: uuid("id").notNull().primaryKey().defaultRandom(),

    fileName: text("file_name").notNull(),
    fileSize: integer("file_size"),
    fileType: text("file_type").notNull(),
    storagePath: text("storage_path"),
    content: text("content"),

    orgId: uuid("org_id").notNull(),
    projectId: uuid("project_id").notNull(),
    uploadedBy: uuid("uploaded_by").references(() => users.id, {
      onDelete: "set null",
    }),

    status: docStatus("status").notNull().default("pending"),
    currentStep: docStep("current_step").notNull().default("uploading"),
    triggerId: text("trigger_id"),
    errorMessage: text("error_message"),

    pageCount: integer("page_count").default(0),
    chunkCount: integer("chunk_count").default(0),

    // metaData: jsonb("meta_data"),

    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
    deletedAt: timestamp("deleted_at"),
  },
  (table) => [
    foreignKey({
      name: "documents_project_fk",
      columns: [table.projectId, table.orgId],
      foreignColumns: [projects.id, projects.orgId],
    }).onDelete("cascade"),
    index("documents_project_org_created_idx").on(
      table.projectId,
      table.orgId,
      table.createdAt,
    ),
  ],
);
