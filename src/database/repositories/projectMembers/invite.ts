import { db } from "@/database/drizzle";
import { projectMemberRoleEnum, projectMembers, projects, users } from "@/database/schema";
import { projectInvitationEmailStatusEnum, projectInvitations } from "@/database/schema/projects/invitation";
import { and, desc, eq, gt, isNull } from "drizzle-orm";


type DbClient =
    | typeof db
    | Parameters<Parameters<typeof db.transaction>[0]>[0];

export const createInvitation = async (
    params: {
        orgId: string;
        projectId: string;
        email: string;
        role: (typeof projectMemberRoleEnum.enumValues)[number];
        invitedBy: string;
        expiresAt: Date;
    },
    tx: DbClient = db,
) => {
    const [invitation] = await tx
        .insert(projectInvitations)
        .values({
            orgId: params.orgId,
            projectId: params.projectId,
            email: params.email.trim().toLowerCase(),
            role: params.role,
            invitedBy: params.invitedBy,
            expiresAt: params.expiresAt,
        })
        .returning();

    return invitation;
};



export const getProjectInvitationById = async (
  params: {
    invitationId: string;
    orgId?: string;
    projectId?: string;
  },
  tx: DbClient = db,
) => {
  const [invitation] = await tx
    .select()
    .from(projectInvitations)
    .where(
      and(
        eq(projectInvitations.id, params.invitationId),
        params.orgId ? eq(projectInvitations.orgId, params.orgId) : undefined,
        params.projectId
          ? eq(projectInvitations.projectId, params.projectId)
          : undefined,
      ),
    )
    .limit(1);

  return invitation;
};


// repo layer: add to invite.ts
export const getInvitationEmailData = async (
  invitationId: string,
  tx: DbClient = db,
) => {
  const [row] = await tx
    .select({
      id: projectInvitations.id,
      email: projectInvitations.email,
      role: projectInvitations.role,
      status: projectInvitations.status,
      expiresAt: projectInvitations.expiresAt,
      projectName: projects.name,
      invitedByName: users.name,
    })
    .from(projectInvitations)
    .innerJoin(projects, eq(projects.id, projectInvitations.projectId))
    .innerJoin(users, eq(users.id, projectInvitations.invitedBy))
    .where(eq(projectInvitations.id, invitationId))
    .limit(1);

  return row;
};


// add `projectMembers` to your "@/database/schema" import
/** True if this email already belongs to a member of the project. */
export const isEmailProjectMember = async (
  params: { projectId: string; email: string },
  tx: DbClient = db,
) => {
  const [row] = await tx
    .select({ id: projectMembers.id })
    .from(projectMembers)
    .innerJoin(users, eq(users.id, projectMembers.userId))
    .where(
      and(
        eq(projectMembers.projectId, params.projectId),
        eq(users.email, params.email.trim().toLowerCase()),
      ),
    )
    .limit(1);

  return !!row;
};



/** Pending, non-expired invites for an email (for the accept pop-up). */
export const getPendingInvitationsByEmail = async (
    email: string,
    tx: DbClient = db,
) => {
    return await tx
        .select({
            id: projectInvitations.id,
            orgId: projectInvitations.orgId,
            projectId: projectInvitations.projectId,
            projectName: projects.name,
            role: projectInvitations.role,
            invitedByName: users.name,
            expiresAt: projectInvitations.expiresAt,
            createdAt: projectInvitations.createdAt,
        })
        .from(projectInvitations)
        .innerJoin(
            projects,
            and(
                eq(projects.id, projectInvitations.projectId),
                eq(projects.orgId, projectInvitations.orgId),
                isNull(projects.deletedAt),
            ),
        )
        .innerJoin(users, eq(users.id, projectInvitations.invitedBy))
        .where(
            and(
                eq(projectInvitations.email, email.trim().toLowerCase()),
                eq(projectInvitations.status, "pending"),
                gt(projectInvitations.expiresAt, new Date()),
            ),
        )
        .orderBy(desc(projectInvitations.createdAt));
};

/** Existing pending invite for this project + email (duplicate check). */
export const getPendingInvitationByProjectAndEmail = async (
    params: { projectId: string; email: string },
    tx: DbClient = db,
) => {
    const [invitation] = await tx
        .select()
        .from(projectInvitations)
        .where(
            and(
                eq(projectInvitations.projectId, params.projectId),
                eq(projectInvitations.email, params.email.trim().toLowerCase()),
                eq(projectInvitations.status, "pending"),
            ),
        )
        .limit(1);

    return invitation;
};


type InvitationUpdate =
    | { type: "status"; status: "accepted"; acceptedBy: string }
    | { type: "status"; status: "revoked" | "expired" }
    | { type: "expiry"; expiresAt: Date };

/**
 * Updates a PENDING invitation. Returns undefined if it is no longer pending.
 * - accept:  { type: "status", status: "accepted", acceptedBy: userId }
 * - revoke:  { type: "status", status: "revoked" }
 * - expire:  { type: "status", status: "expired" }
 * - renew:   { type: "expiry", expiresAt: newDate }
 */
export const updateInvitation = async (
    invitationId: string,
    update: InvitationUpdate,
    tx: DbClient = db,
) => {
    const now = new Date();

    const changes =
        update.type === "expiry"
            ? // renewal: new expiry, and a fresh email is about to be sent
            { expiresAt: update.expiresAt, emailStatus: "pending" as const }
            : update.status === "accepted"
                ? {
                    status: update.status,
                    acceptedBy: update.acceptedBy,
                    acceptedAt: now,
                }
                : { status: update.status };

    const [invitation] = await tx
        .update(projectInvitations)
        .set({ ...changes, updatedAt: now })
        .where(
            and(
                eq(projectInvitations.id, invitationId),
                eq(projectInvitations.status, "pending"),
            ),
        )
        .returning();

    return invitation;
};



type EmailStatus = Exclude<
    (typeof projectInvitationEmailStatusEnum.enumValues)[number],
    "pending"
>;

/** Called by the Trigger.dev task after trying to send: "sent" or "failed". */
export const updateInvitationEmailStatus = async (
    invitationId: string,
    emailStatus: EmailStatus,
    tx: DbClient = db,
) => {
    const [invitation] = await tx
        .update(projectInvitations)
        .set({ emailStatus, updatedAt: new Date() })
        .where(eq(projectInvitations.id, invitationId))
        .returning({
            id: projectInvitations.id,
            emailStatus: projectInvitations.emailStatus,
        });

    return invitation;
};



/** Pending invites of a project (members page: see, resend, revoke). */
export const listPendingInvitationsByProject = async (
    params: { orgId: string; projectId: string },
    tx: DbClient = db,
) => {
    return await tx
        .select({
            id: projectInvitations.id,
            email: projectInvitations.email,
            role: projectInvitations.role,
            emailStatus: projectInvitations.emailStatus,
            invitedByName: users.name,
            expiresAt: projectInvitations.expiresAt,
            createdAt: projectInvitations.createdAt,
        })
        .from(projectInvitations)
        .innerJoin(users, eq(users.id, projectInvitations.invitedBy))
        .where(
            and(
                eq(projectInvitations.orgId, params.orgId),
                eq(projectInvitations.projectId, params.projectId),
                eq(projectInvitations.status, "pending"),
            ),
        )
        .orderBy(desc(projectInvitations.createdAt));
};