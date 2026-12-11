"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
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
import { toast } from "@/components/ui/toast";
import { deleteDocumentAction } from "../../actions/document-action";

type DeleteDocumentButtonProps = {
  documentId: string;
  fileName: string;
  projectId: string;
};

export function DeleteDocumentButton({
  documentId,
  fileName,
  projectId,
}: DeleteDocumentButtonProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    startTransition(async () => {
      try {
        const result = await deleteDocumentAction({
          projectId,
          documentId,
        });

        if (!result.success) {
          throw new Error(result.errormessage);
        }

        toast.add({
          type: "success",
          title: "Document deleted",
          description: `${fileName} has been removed from this project.`,
        });

        setOpen(false);
        router.refresh();
      } catch (error) {
        toast.add({
          type: "error",
          title: "Couldn't delete document",
          description:
            error instanceof Error
              ? error.message
              : "Something went wrong. Please try again.",
        });

        console.error("Delete document error:", error);
      }
    });
  }

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (!isPending) setOpen(next);
      }}
    >
      <AlertDialogTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8 shrink-0 text-muted-foreground hover:text-destructive"
            aria-label={`Delete ${fileName}`}
          >
            <Trash2 className="size-4" />
          </Button>
        }
      />

      <AlertDialogContent className="w-[calc(100vw-2rem)] max-w-md gap-5">
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this document?</AlertDialogTitle>
          <AlertDialogDescription className="break-words">
            Are you sure you want to delete{" "}
            <span className="font-medium text-foreground">{fileName}</span>?
            This can&apos;t be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>
            No, keep it
          </AlertDialogCancel>
          <Button
            type="button"
            variant="destructive"
            disabled={isPending}
            onClick={handleDelete}
          >
            {isPending && <Loader2 className="size-3.5 animate-spin" />}
            {isPending ? "Deleting" : "Yes, delete"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
