import { schemaTask, logger } from "@trigger.dev/sdk";
import { z } from "zod";

import { resend, EMAIL_FROM } from "../lib/email/resend";
import { ProjectInviteEmail } from "../lib/email/templet";
import {
  getInvitationEmailData,
  updateInvitationEmailStatus,
} from "../database/repositories/projectMembers/invite";

export const SendInviteEmailSchema = z.object({
  invitationId: z.string(),
});

export type SendInviteEmailPayload = z.infer<typeof SendInviteEmailSchema>;

export const sendInviteEmailTask = schemaTask({
  id: "send-invite-email",
  schema: SendInviteEmailSchema,
  retry: { maxAttempts: 3 },

  run: async (payload) => {
    const invite = await getInvitationEmailData(payload.invitationId);

    if (!invite) {
      logger.warn("Invitation not found, skipping", payload);
      return { success: false, skipped: true };
    }

    if (invite.status !== "pending" || invite.expiresAt < new Date()) {
      logger.info("Invitation no longer valid, skipping", payload);
      return { success: false, skipped: true };
    }

    const appUrl = process.env.APP_URL;
    if (!appUrl) throw new Error("APP_URL is missing");

    const expiresInDays = Math.max(
      1,
      Math.ceil((invite.expiresAt.getTime() - Date.now()) / 86_400_000),
    );

    const next = encodeURIComponent(`/dashboard?invitationId=${invite.id}`);
    const acceptUrl = `${appUrl}/login?next=${next}`;

    const { data, error } = await resend.emails.send(
      {
        from: EMAIL_FROM,
        to: invite.email,
        subject: `${invite.invitedByName} invited you to join ${invite.projectName}`,
        react: ProjectInviteEmail({
          inviterName: invite.invitedByName,
          projectName: invite.projectName,
          role: invite.role,
          acceptUrl,
          expiresInDays,
        }),
      },
      {
        idempotencyKey: `project-invite/${invite.id}/${invite.expiresAt.getTime()}`,
      },
    );

    // throwing is what makes Trigger retry
    if (error) throw new Error(error.message);

    await updateInvitationEmailStatus(invite.id, "sent");

    logger.info("Invite email sent", {
      invitationId: invite.id,
      resendId: data?.id,
    });

    return { success: true, invitationId: invite.id };
  },

  // runs only after all retries are used up
  onFailure: async ({ payload, error }) => {
    logger.error("send-invite-email failed", {
      invitationId: payload.invitationId,
      error: error instanceof Error ? error.message : String(error),
    });
    await updateInvitationEmailStatus(payload.invitationId, "failed");
  },
});