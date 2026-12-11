import {
  boolean,
  foreignKey,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

import { projects } from "./projects";
import { users } from "../users/users";

export const projectChatMessageRoleEnum = pgEnum("project_chat_message_role", [
  "user",
  "assistant",
]);

export const projectChatSessions = pgTable(
  "project_chat_sessions",
  {
    id: uuid("id").notNull().primaryKey().defaultRandom(),
    orgId: uuid("org_id").notNull(),
    projectId: uuid("project_id").notNull(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title"),
    summarizedHistory: text("summarized_history"),
    lastSummarizedMessageIndex: integer("last_summarized_message_index"),
    activeTurnId: uuid("active_turn_id"),
    turnLockExpiresAt: timestamp("turn_lock_expires_at", {
      withTimezone: true,
    }),
    pinned: boolean("pinned").notNull().default(false),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    foreignKey({
      name: "project_chat_sessions_project_fk",
      columns: [table.projectId, table.orgId],
      foreignColumns: [projects.id, projects.orgId],
    }).onDelete("cascade"),
    index("project_chat_sessions_owner_idx").on(
      table.projectId,
      table.userId,
      table.updatedAt,
    ),
  ],
);

export const projectChatMessages = pgTable(
  "project_chat_messages",
  {
    id: uuid("id").notNull().primaryKey().defaultRandom(),
    sessionId: uuid("session_id")
      .notNull()
      .references(() => projectChatSessions.id, { onDelete: "cascade" }),
    role: projectChatMessageRoleEnum("role").notNull(),
    content: text("content").notNull(),
    messageIndex: integer("message_index").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    unique("project_chat_messages_session_index_unique").on(
      table.sessionId,
      table.messageIndex,
    ),
  ],
);
