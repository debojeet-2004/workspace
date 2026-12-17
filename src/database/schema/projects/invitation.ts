import { sql } from "drizzle-orm";
import { foreignKey, index, pgEnum, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { projectMemberRoleEnum, projects } from "./projects";
import { users } from "../users/users";
// add uniqueIndex to your existing drizzle-orm/pg-core import

export const projectInvitationStatusEnum = pgEnum("project_invitation_status", [
  "pending",
  "accepted",
  "revoked",
  "expired",
]);

export const projectInvitationEmailStatusEnum = pgEnum(
  "project_invitation_email_status",
  ["pending", "sent", "failed"],
);

export const projectInvitations = pgTable(
  "project_invitations",
  {
    id: uuid("id").notNull().primaryKey().defaultRandom(),

    orgId: uuid("org_id").notNull(),
    projectId: uuid("project_id").notNull(),

    // always store lowercase (normalize in the service layer)
    email: text("email").notNull(),
    role: projectMemberRoleEnum("role").notNull().default("viewer"),

    status: projectInvitationStatusEnum("status").notNull().default("pending"),
    emailStatus: projectInvitationEmailStatusEnum("email_status")
      .notNull()
      .default("pending"),

    invitedBy: uuid("invited_by")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    acceptedBy: uuid("accepted_by").references(() => users.id, {
      onDelete: "set null",
    }),

    expiresAt: timestamp("expires_at").notNull(),
    acceptedAt: timestamp("accepted_at"),

    updatedAt: timestamp("updated_at").notNull().defaultNow(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    // project must exist AND belong to this org
    foreignKey({
      name: "project_invitations_project_fk",
      columns: [table.projectId, table.orgId],
      foreignColumns: [projects.id, projects.orgId],
    }).onDelete("cascade"),

    // only one pending invite per project + email
    uniqueIndex("project_invitations_pending_unique")
      .on(table.projectId, table.email)
      .where(sql`${table.status} = 'pending'`),

    // used to find pending invites when a user logs in
    index("project_invitations_email_idx").on(table.email),
  ],
);