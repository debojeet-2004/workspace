import {
  index,
  pgTable,
  uuid,
  text,
  pgEnum,
  timestamp,
  unique,
} from "drizzle-orm/pg-core";
import { users } from "../users/users";
import { jsonb } from "drizzle-orm/pg-core";
import { projects } from "../projects/projects";

export const issueTypeEnum = pgEnum("issue_type", [
  "bug",
  "feature",
  "improvement",
]);

export const issueStatusEnum = pgEnum("issue_status", [
  "cancled",
  "todo",
  "in_progress",
  "review",
  "completed",
]);

export const issuePriorityEnum = pgEnum("issue_priority", [
  "low",
  "medium",
  "high",
  "urgent",
]);

export const issues = pgTable(
  "issues",
  {
    id: uuid("id").notNull().primaryKey().defaultRandom(),
    title: text("title").notNull(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    createdBy: uuid("created_by").references(() => users.id, {
      onDelete: "set null",
    }),

    type: issueTypeEnum("type").notNull().default("feature"),
    status: issueStatusEnum("status").notNull().default("todo"),
    priority: issuePriorityEnum("priority").notNull().default("medium"),
    deadline: timestamp("deadline"),
    content: text("content"),
    reviewers: jsonb("reviewers").notNull().default([]),

    updatedAt: timestamp("updated_at").notNull().defaultNow(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    index("issues_project_created_idx").on(table.projectId, table.createdAt),
    index("issues_project_status_idx").on(table.projectId, table.status),
  ],
);

export const issueAssignees = pgTable(
  "issue_assignees",
  {
    id: uuid("id").notNull().primaryKey().defaultRandom(),
    issueId: uuid("issue_id")
      .notNull()
      .references(() => issues.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    assignedAt: timestamp("assigned_at").notNull().defaultNow(),
  },
  (table) => [unique("issue_user_unique").on(table.issueId, table.userId)],
);

export const issueComments = pgTable(
  "issue_comments",
  {
    id: uuid("id").notNull().primaryKey().defaultRandom(),
    issueId: uuid("issue_id")
      .notNull()
      .references(() => issues.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    content: text("content").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    index("issue_comments_issue_created_idx").on(
      table.issueId,
      table.createdAt,
    ),
  ],
);
