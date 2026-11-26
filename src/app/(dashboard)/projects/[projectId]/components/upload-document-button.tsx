"use client";

import * as React from "react";
import { FileUp, Loader2, Upload } from "lucide-react";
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
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import {
  completeDocumentUpload,
  getDocumentUploadUrl,
} from "../actions/uplode_doc";
import { useRouter } from "next/navigation";

export function UploadDocumentButton({
  orgId,
  projectId,
}: {
  orgId: string;
  projectId: string;
}) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [name, setName] = React.useState("");
  const [file, setFile] = React.useState<File | null>(null);
  const [nameError, setNameError] = React.useState("");
  const [fileError, setFileError] = React.useState("");
  const [isUploading, setIsUploading] = React.useState(false);

  const resetForm = () => {
    setName("");
    setFile(null);
    setNameError("");
    setFileError("");
  };

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen && !isUploading) resetForm();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0] || null;
    setFileError("");

    if (
      selectedFile &&
      (!selectedFile.name.toLowerCase().endsWith(".pdf") ||
        (selectedFile.type !== "" &&
          selectedFile.type.toLowerCase() !== "application/pdf"))
    ) {
      setFile(null);
      setFileError("Only PDF files are allowed.");
      event.target.value = "";
      return;
    }

    setFile(selectedFile);
    if (selectedFile && !name.trim()) {
      setName(selectedFile.name.replace(/\.[^/.]+$/, ""));
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!name.trim()) {
      setNameError("Document name is required.");
      return;
    }

    if (
      !file ||
      !file.name.toLowerCase().endsWith(".pdf") ||
      (file.type !== "" && file.type.toLowerCase() !== "application/pdf")
    ) {
      setFileError(
        file ? "Only PDF files are allowed." : "Choose a PDF file to upload.",
      );
      return;
    }

    setNameError("");
    setFileError("");
    setIsUploading(true);

    try {
      const filename = `${name.trim()}.pdf`;
      const filetype = "application/pdf";

      const { documentId, signedUrl } = await getDocumentUploadUrl({
        orgId,
        projectId,
        filename,
        filetype,
      });

      const uploadResponse = await fetch(signedUrl, {
        method: "PUT",
        headers: {
          "Content-Type": filetype,
        },
        body: file,
        credentials: "omit",
      });

      if (!uploadResponse.ok) {
        throw new Error(
          `Could not upload file to storage (${uploadResponse.status}).`,
        );
      }

      const completion = await completeDocumentUpload({
        orgId,
        projectId,
        documentId,
      });

      toast.add({
        type: "success",
        title: "Document uploaded",
        description:
          completion.message ||
          `${name.trim()} has been added to this project.`,
      });
      resetForm();
      setOpen(false);
      router.refresh();
    } catch (error) {
      toast.add({
        type: "error",
        title: "Could not upload document",
        description:
          error instanceof Error ? error.message : "Please try again.",
      });
      console.error("Upload document error:", error);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogTrigger
        render={
          <Button size="sm" className="w-full rounded-xl sm:w-auto">
            <Upload />
            Upload document
          </Button>
        }
      />

      <AlertDialogContent className="w-[calc(100vw-2rem)] max-w-md">
        <form onSubmit={handleSubmit}>
          <AlertDialogHeader>
            <AlertDialogTitle>Upload document</AlertDialogTitle>
            <AlertDialogDescription>
              Add a PDF document to this project.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="mt-5 flex flex-col gap-5">
            <Field data-invalid={Boolean(nameError)}>
              <FieldLabel htmlFor="document-name">
                Document name <span className="text-destructive">*</span>
              </FieldLabel>
              <Input
                id="document-name"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  setNameError("");
                }}
                placeholder="e.g. Product requirements"
                maxLength={120}
                aria-invalid={Boolean(nameError)}
                autoFocus
              />
              {nameError && <FieldError>{nameError}</FieldError>}
            </Field>

            <Field data-invalid={Boolean(fileError)}>
              <FieldLabel htmlFor="document-file">
                File <span className="text-destructive">*</span>
              </FieldLabel>
              <label
                htmlFor="document-file"
                className="flex min-h-24 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 px-4 text-center transition-colors hover:border-primary/30 hover:bg-primary/[0.03]"
              >
                <FileUp className="mb-2 size-5 text-muted-foreground" />
                <span className="max-w-full truncate text-sm font-medium">
                  {file ? file.name : "Choose a file"}
                </span>
                <span className="mt-1 text-xs text-muted-foreground">
                  PDF files only · click to browse
                </span>
              </label>
              <input
                id="document-file"
                type="file"
                className="sr-only"
                onChange={handleFileChange}
                accept=".pdf,application/pdf"
              />
              {fileError && <FieldError>{fileError}</FieldError>}
            </Field>
          </div>

          <AlertDialogFooter className="mt-6">
            <AlertDialogCancel disabled={isUploading} className="rounded-xl">
              Cancel
            </AlertDialogCancel>
            <Button
              type="submit"
              disabled={!name.trim() || !file || isUploading}
              className="rounded-xl"
            >
              {isUploading ? (
                <>
                  <Loader2 className="animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload />
                  Upload
                </>
              )}
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
