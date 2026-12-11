"use client";

import { useState } from "react";
import { Loader2, Trash2 } from "lucide-react";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { deleteProjectAction } from "../action";
import { toast } from "@/components/ui/toast";

type DeleteProjectButtonProps = {
  projectId: string;
  orgId: string;
  projectName: string;
  className?: string;
};

export function DeleteProjectButton({
  projectId,
  orgId,
  projectName,
  className,
}: DeleteProjectButtonProps) {
  const [open, setOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleDeleteOk() {
    setIsDeleting(true);
    try {
      const result = await deleteProjectAction({ projectId, orgId });

      if (!result.success) {
        // keep the dialog open so the user can retry or cancel
        toast.add({
          type: "error",
          description: result.errormessage,
        });
        return;
      }

      toast.add({
        type: "success",
        description: `"${projectName}" was deleted.`,
      });
      setOpen(false);
    } catch (error) {
      console.error(error);
      toast.add({
        type: "error",
        description: "Unable to delete the project. Please try again.",
      });
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => !isDeleting && setOpen(next)}
    >
      <AlertDialogTrigger>
        <button
          type="button"
          aria-label={`Delete ${projectName}`}
          title="Delete project"
          className={
            "flex size-9 shrink-0 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition-colors hover:border-destructive/30 hover:bg-destructive/[0.08] hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive/40 " +
            (className ?? "")
          }
        >
          <Trash2 className="size-4" />
        </button>
      </AlertDialogTrigger>

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this project?</AlertDialogTitle>
          <AlertDialogDescription>
            <span className="font-medium text-foreground">{projectName}</span>{" "}
            will be permanently deleted. This can&apos;t be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
          {/* Plain Button (not AlertDialogAction) so the dialog stays open while deleting */}
          <Button
            type="button"
            variant="destructive"
            onClick={handleDeleteOk}
            disabled={isDeleting}
          >
            {isDeleting && <Loader2 className="size-4 animate-spin" />}
            {isDeleting ? "Deleting..." : "Confirm"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
