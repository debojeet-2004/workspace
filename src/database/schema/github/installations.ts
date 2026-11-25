import {
  pgTable,
  uuid,
  text,
  integer,
  timestamp,
  jsonb,
  unique,
} from "drizzle-orm/pg-core";
import { organizations } from "../organizations/organizations";
import { users } from "../users/users";

export const githubInstallations = pgTable(
  "github_installations",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    installationId: integer("installation_id").notNull(),

    accountId: text("account_id").notNull(),
    accountLogin: text("account_login").notNull(),
    accountType: text("account_type").notNull(),

    permissions: jsonb("permissions").$type<Record<string, string>>(),

    suspendedAt: timestamp("suspended_at", {
      withTimezone: true,
    }),

    uninstalledAt: timestamp("uninstalled_at", {
      withTimezone: true,
    }),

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
  (table) => [unique("github_installation_id_unique").on(table.installationId)],
);

export const orgInstallations = pgTable(
  "org_installations",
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

    linkedBy: uuid("linked_by")
      .notNull()
      .references(() => users.id),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    unique("org_installation_unique").on(table.orgId, table.installationRefId),
  ],
);
