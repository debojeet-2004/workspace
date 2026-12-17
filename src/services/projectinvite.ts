import { createInvitation, getInvitationEmailData, getPendingInvitationByProjectAndEmail, getPendingInvitationsByEmail, getProjectInvitationById, isEmailProjectMember, listPendingInvitationsByProject, updateInvitation, updateInvitationEmailStatus } from "@/database/repositories/projectMembers/invite";
import { authorize } from "./authorization";
import { failure, handleActionError, isUuid, success } from "./utility";
import { getCurrentUser } from "@/lib/session";
import { tasks } from "@trigger.dev/sdk";
import { sendInviteEmailTask } from "@/triggers/send_invite_email";
import z from "zod";
import { addProjectMember } from "@/database/repositories/projectMembers/repo";
import { db } from "@/database/drizzle";


const INVITE_EXPIRY_DAYS = 7;


const InviteMemberSchema = z.object({
  email: z.email(),
  role: z.enum(["project_manager", "developer", "viewer"]),
});

export const inviteMember = async (input: {
  orgId: string;
  projectId: string;
  email: string;
  role: string;
}) => {
  try {
    // Step 1: check permission
    const access = await authorize("project.members.manage", {
      orgId: input.orgId,
      projectId: input.projectId,
    });
    if (!access.success) return failure(access.errormessage);

    // Step 2: validate the email and role
    const parsed = InviteMemberSchema.safeParse({
      email: input.email.trim().toLowerCase(),
      role: input.role,
    });
    if (!parsed.success) return failure("Enter a valid email and role.");
    const { email, role } = parsed.data;

    // Step 3: block inviting yourself
    const user = await getCurrentUser();
    if (!user) return failure("Authentication required.");
    if (email === user.email.toLowerCase()) {
      return failure("You can't invite yourself.");
    }

    // Step 4: block someone who is already in the project
    const alreadyMember = await isEmailProjectMember({
      projectId: input.projectId,
      email,
    });
    if (alreadyMember) return failure("This person is already in the project.");

    // Step 5: look for an existing pending invite
    const existing = await getPendingInvitationByProjectAndEmail({
      projectId: input.projectId,
      email,
    });

    // Step 6: still valid -> stop. expired -> renew it (and use the new role).
    // Step 7: no invite at all -> create a new one.
    let invitationId: string;

    if (existing && existing.expiresAt > new Date()) {
      return failure("This email already has a pending invitation.");
    } else if (existing) {
      const renewed = await updateInvitation(existing.id, {
        type: "expiry",
        expiresAt: new Date(Date.now() + INVITE_EXPIRY_DAYS * 86_400_000),
      });
      if (!renewed) return failure("This invitation is no longer pending.");
      invitationId = renewed.id;
    } else {
      const created = await createInvitation({
        orgId: input.orgId,
        projectId: input.projectId,
        email,
        role,
        invitedBy: user.id,
        expiresAt: new Date(Date.now() + INVITE_EXPIRY_DAYS * 86_400_000),
      });
      invitationId = created.id;
    }

    // Step 8: queue the email task (the invite is already saved)
    try {
      await tasks.trigger<typeof sendInviteEmailTask>("send-invite-email", {
        invitationId,
      });
    } catch (error) {
      await updateInvitationEmailStatus(invitationId, "failed");
      return handleActionError(
        "inviteMemberService.queueEmail",
        error,
        "Invitation saved, but the email could not be queued. Use resend from the members list.",
      );
    }

    // Step 9: return success
    return success({ invitationId });
  } catch (error) {
    return handleActionError(
      "inviteMemberService",
      error,
      "Unable to send the invitation. Please try again.",
    );
  }
};

export const resendInvitation = async (input: {
  orgId: string;
  projectId: string;
  invitationId: string;
}) => {
  try {
    // Step 1: check permission
    const access = await authorize("project.members.manage", {
      orgId: input.orgId,
      projectId: input.projectId,
    });
    if (!access.success) return failure(access.errormessage);

    // Step 2: validate the invitation id
    if (!isUuid(input.invitationId)) return failure("Invalid invitation ID.");

    // Step 3: load the invite, only if it belongs to THIS org + project
    const invitation = await getProjectInvitationById({
      invitationId: input.invitationId,
      orgId: input.orgId,
      projectId: input.projectId,
    });
    if (!invitation) return failure("Invitation not found.");

    // Step 4: renew the expiry (fresh 7 days, email status back to pending)
    // returns nothing if the invite is no longer pending
    const renewed = await updateInvitation(invitation.id, {
      type: "expiry",
      expiresAt: new Date(Date.now() + INVITE_EXPIRY_DAYS * 86_400_000),
    });
    if (!renewed) return failure("This invitation is no longer pending.");

    // Step 5: queue the email task
    // the invite is already saved, so a queue failure gets its own message
    try {
      await tasks.trigger<typeof sendInviteEmailTask>("send-invite-email", {
        invitationId: renewed.id,
      });
    } catch (error) {
      await updateInvitationEmailStatus(renewed.id, "failed");
      return handleActionError(
        "resendInvitationService.queueEmail",
        error,
        "Invitation renewed, but the email could not be queued. Please try again.",
      );
    }

    // Step 6: return success
    return success({ invitationId: renewed.id });
  } catch (error) {
    return handleActionError(
      "resendInvitationService",
      error,
      "Unable to resend the invitation. Please try again.",
    );
  }
};

export const revokeInvitation = async (input: {
  orgId: string;
  projectId: string;
  invitationId: string;
}) => {
  try {
    const access = await authorize("project.members.manage", {
      orgId: input.orgId,
      projectId: input.projectId,
    });
    if (!access.success) return failure(access.errormessage);

    if (!isUuid(input.invitationId)) return failure("Invalid invitation ID.");

    // scoped lookup: the invite must belong to THIS org + project
    const invitation = await getProjectInvitationById({
      invitationId: input.invitationId,
      orgId: input.orgId,
      projectId: input.projectId,
    });
    if (!invitation) return failure("Invitation not found.");

    const revoked = await updateInvitation(invitation.id, {
      type: "status",
      status: "revoked",
    });
    if (!revoked) return failure("This invitation is no longer pending.");

    return success({ invitationId: revoked.id });
  } catch (error) {
    return handleActionError(
      "revokeInvitationService",
      error,
      "Unable to revoke the invitation. Please try again.",
    );
  }
};

export const acceptInvitation = async (input: { invitationId: string }) => {
  try {
    // Step 1: must be logged in
    const user = await getCurrentUser();
    if (!user) return failure("Authentication required.");

    // Step 2: load the invite by id only
    const invitation = await getProjectInvitationById({
      invitationId: input.invitationId,
    });
    if (!invitation) return failure("Invitation not found.");

    // Step 3: must still be pending and not expired
    if (invitation.status !== "pending") {
      return failure("This invitation is no longer valid.");
    }
    if (invitation.expiresAt < new Date()) {
      return failure("This invitation has expired.");
    }

    // Step 4: the logged-in email must match the invited email
    if (user.email.trim().toLowerCase() !== invitation.email) {
      return failure(
        "This invitation was sent to a different email. Sign in with that one.",
      );
    }

    // Step 5: already a member? then nothing to do
    const alreadyMember = await isEmailProjectMember({
      projectId: invitation.projectId,
      email: invitation.email,
    });
    if (alreadyMember) return failure("You are already in this project.");

    // Step 6: one transaction, mark accepted first, then add the member
    const { projectId, orgId } = await db.transaction(async (tx) => {
      const accepted = await updateInvitation(
        invitation.id,
        { type: "status", status: "accepted", acceptedBy: user.id },
        tx,
      );
      if (!accepted) throw new Error("INVITE_NOT_PENDING");

      await addProjectMember(
        {
          orgId: invitation.orgId,
          projectId: invitation.projectId,
          userId: user.id,
          role: invitation.role,
        },
        tx,
      );

      return { projectId: invitation.projectId, orgId: invitation.orgId };
    });

    // Step 7: return the project id and org id
    return success({ projectId, orgId });
  } catch (error) {
    if (error instanceof Error && error.message === "INVITE_NOT_PENDING") {
      return failure("This invitation is no longer valid.");
    }
    return handleActionError(
      "acceptInvitationService",
      error,
      "Unable to accept the invitation. Please try again.",
    );
  }
};

export const getMyPendingInvitations = async () => {
    try {
        const user = await getCurrentUser();
        if (!user) return failure("Authentication required.");

        const invitations = await getPendingInvitationsByEmail(user.email);

        return success(invitations);
    } catch (error) {
        return handleActionError(
            "getMyPendingInvitationsService",
            error,
            "Unable to fetch your invitations. Please try again.",
        );
    }
}

export const getProjectPendingInvitations = async (input: {
    orgId: string;
    projectId: string;
}) => {
    try {
        const access = await authorize("project.members.read", {
            orgId: input.orgId,
            projectId: input.projectId,
        });
        if (!access.success) return failure(access.errormessage);

        const invitations = await listPendingInvitationsByProject({
            orgId: input.orgId,
            projectId: input.projectId,
        });
        const now = new Date();
        return success(
            invitations.map((invitation) => ({
                ...invitation,
                isExpired: invitation.expiresAt < now,
            })),
        );
    } catch (error) {
        return handleActionError(
            "getProjectPendingInvitationsService",
            error,
            "Unable to fetch pending invitations. Please try again.",
        );
    }
} 

export const getMyInvitationById = async (input: { invitationId: string }) => {
  try {
    // Step 1: must be logged in
    const user = await getCurrentUser();
    if (!user) return failure("Authentication required.");

    // Step 2: validate the id
    if (!isUuid(input.invitationId)) return failure("Invalid invitation link.");

    // Step 3: load the invite
    const invitation = await getInvitationEmailData(input.invitationId);
    if (!invitation) return failure("Invitation not found.");

    // Step 4: the logged-in email must match the invited email
    if (user.email.trim().toLowerCase() !== invitation.email) {
      return failure(
        "This invitation was sent to a different email. Sign in with that one.",
      );
    }

    // Step 5: must still be pending and not expired
    if (invitation.status !== "pending") {
      return failure("This invitation is no longer valid.");
    }
    if (invitation.expiresAt < new Date()) {
      return failure("This invitation has expired.");
    }

    // Step 6: return only what the dialog shows
    return success({
      invitationId: invitation.id,
      projectName: invitation.projectName,
      invitedByName: invitation.invitedByName,
      role: invitation.role,
    });
  } catch (error) {
    return handleActionError(
      "getMyInvitationByIdService",
      error,
      "Unable to load the invitation. Please try again.",
    );
  }
};