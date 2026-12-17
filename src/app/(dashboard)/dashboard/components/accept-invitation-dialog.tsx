"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { acceptProjectInvitation } from "../../projects/[projectId]/members/action";

const ROLE_LABELS: Record<string, string> = {
  project_manager: "Project manager",
  developer: "Developer",
//   viewer: "Viewer",
};

type AcceptInvitationDialogProps = {
  invitationId: string;
  projectName: string;
  invitedByName: string;
  role: string;
};

export function AcceptInvitationDialog({
  invitationId,
  projectName,
  invitedByName,
  role,
}: AcceptInvitationDialogProps) {
  const router = useRouter();
  const [open, setOpen] = React.useState(true);
  const [error, setError] = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  // Cancel, Escape or outside click: close and clear the URL param.
  // The invite stays pending.
  function handleOpenChange(nextOpen: boolean) {
    if (isSubmitting) return;
    setOpen(nextOpen);
    if (!nextOpen) router.replace("/dashboard");
  }

  async function handleAccept() {
    setError("");
    setIsSubmitting(true);

    try {
      const result = await acceptProjectInvitation(invitationId);

      if (!result.success) {
        setError(result.errormessage);
        setIsSubmitting(false);
        return;
      }

      // Keep isSubmitting true so the buttons stay disabled while redirecting.
      router.replace(`/projects/${result.data.projectId}`);
    } catch (err) {
      console.error("Accept invitation error:", err);
      setError("Unable to accept the invitation. Please try again.");
      setIsSubmitting(false);
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent className="w-[calc(100vw-2rem)] max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle>You're invited to a project</AlertDialogTitle>
          <AlertDialogDescription>
            <strong>{invitedByName}</strong> invited you to join{" "}
            <strong>{projectName}</strong> as{" "}
            <strong>{ROLE_LABELS[role] ?? role}</strong>.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}

        <AlertDialogFooter className="mt-4">
          <AlertDialogCancel disabled={isSubmitting} className="rounded-xl">
            Cancel
          </AlertDialogCancel>
          <Button
            type="button"
            onClick={handleAccept}
            disabled={isSubmitting}
            className="rounded-xl"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="animate-spin" />
                Joining...
              </>
            ) : (
              "Accept invitation"
            )}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}