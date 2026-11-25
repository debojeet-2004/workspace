import {
  pgTable,
  uuid,
  text,
  timestamp,
  boolean,
  unique,
  index,
  pgEnum,
} from "drizzle-orm/pg-core";

import { organizations } from "../organizations/organizations";
import { githubInstallations } from "./installations";
import { projects } from "../projects/projects";
import { users } from "../users/users";

export const githubSyncStatusEnum = pgEnum("github_sync_status", [
  "pending",
  "syncing",
  "processed",
  "failed",
]);

export const githubRepos = pgTable(
  "github_repos",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    orgId: uuid("org_id")
      .notNull()
      .references(() => organizations.id, {
        onDelete: "cascade",
      }),

    installationRefId: uuid("installation_ref_id")
      .notNull()
      .references(() => githubInstallations.id, {
        onDelete: "cascade",
      }),

    githubRepositoryId: text("github_repository_id").notNull(),

    repoOwner: text("repo_owner").notNull(),
    repoName: text("repo_name").notNull(),
    fullName: text("full_name").notNull(),

    defaultBranch: text("default_branch").default("main"),
    isPrivate: boolean("is_private").notNull().default(false),

    syncStatus: githubSyncStatusEnum("sync_status")
      .notNull()
      .default("pending"),

    triggerRunId: text("trigger_run_id"),

    lastSyncedAt: timestamp("last_synced_at", {
      withTimezone: true,
    }),

    lastCommitSha: text("last_commit_sha"),

    errorMessage: text("error_message"),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .notNull()
      .defaultNow(),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    unique("org_installation_repo_unique").on(
      table.orgId,
      table.installationRefId,
      table.githubRepositoryId,
    ),

    index("github_repo_org_idx").on(table.orgId),
    index("github_repo_installation_idx").on(table.installationRefId),
  ],
);

export const projectRepos = pgTable(
  "project_repos",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, {
        onDelete: "cascade",
      }),

    linkedBy: uuid("linked_by")
      .notNull()
      .references(() => users.id),

    githubRepoId: uuid("github_repo_id")
      .notNull()
      .references(() => githubRepos.id, {
        onDelete: "cascade",
      }),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    unique("project_repo_unique").on(table.projectId, table.githubRepoId),

    index("project_repo_project_idx").on(table.projectId),
  ],
);
