import {
  pgTable,
  uuid,
  text,
  pgEnum,
  timestamp,
  unique,
  foreignKey,
  index,
} from "drizzle-orm/pg-core";

import { members, organizations } from "../organizations/organizations";
import { users } from "../users/users";

export const projectStatusEnum = pgEnum("project_status", [
  "planning",
  "active",
  "completed",
  "on_hold",
  "cancelled",
]);

export const projectMemberRoleEnum = pgEnum("project_member_role", [
  "project_manager",
  "developer",
  "viewer",
]);

export const DEFAULT_PROJECT_DESCRIPTION =
    "No project description provided. This workspace is used for managing projects, tasks, issues, and related activities.";


export const projects = pgTable(
  "projects",
  {
    id: uuid("id").notNull().primaryKey().defaultRandom(),
    orgId: uuid("org_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),

    name: text("name").notNull(),
    description: text("description").default(DEFAULT_PROJECT_DESCRIPTION),
    slug: text("slug").notNull().unique(),
    status: projectStatusEnum("status").notNull().default("planning"),
    createdBy: uuid("created_by")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),

    updatedAt: timestamp("updated_at").notNull().defaultNow(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    deletedAt: timestamp("deleted_at"),
  },
  (table) => [
    unique("projects_org_slug_unique").on(table.orgId, table.slug),
    unique("projects_id_org_unique").on(table.id, table.orgId),
  ],
);

export const projectMembers = pgTable(
  "project_members",
  {
    id: uuid("id").notNull().primaryKey().defaultRandom(),

    orgId: uuid("org_id").notNull(),
    projectId: uuid("project_id").notNull(),
    userId: uuid("user_id").notNull(),

    role: projectMemberRoleEnum("role").notNull().default("viewer"),
    joinedAt: timestamp("joined_at").notNull().defaultNow(),

    updatedAt: timestamp("updated_at").notNull().defaultNow(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    // project must exist AND belong to this org
    foreignKey({
      name: "project_members_project_fk",
      columns: [table.projectId, table.orgId],
      foreignColumns: [projects.id, projects.orgId],
    }).onDelete("cascade"),

    // user must be a member of this org
    foreignKey({
      name: "project_members_member_fk",
      columns: [table.orgId, table.userId],
      foreignColumns: [members.organizationId, members.userId],
    }).onDelete("cascade"),

    unique("project_user_unique").on(table.projectId, table.userId),
    index("project_members_user_idx").on(table.userId),
  ],
);
