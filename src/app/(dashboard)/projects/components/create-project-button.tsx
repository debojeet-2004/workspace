"use client";

import * as React from "react";
import { FolderPlus, Loader2 } from "lucide-react";
import { z } from "zod";
import {
  AlertDialog,
  AlertDialogAction,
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
import { createProject } from "@/app/(dashboard)/projects/action";

const projectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Project name is required.")
    .max(80, "Project name must be 80 characters or fewer."),
  description: z
    .string()
    .trim()
    .max(500, "Description must be 500 characters or fewer."),
});

export function CreateProjectButton({ orgId }: { orgId: string }) {
  const [open, setOpen] = React.useState(false);
  const [name, setName] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [errors, setErrors] = React.useState<
    Partial<Record<"name" | "description", string>>
  >({});
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const resetForm = () => {
    setName("");
    setDescription("");
    setErrors({});
  };

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen && !isSubmitting) resetForm();
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const result = projectSchema.safeParse({ name, description });
    if (!result.success) {
      const fieldErrors: Partial<Record<"name" | "description", string>> = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0];
        if (field === "name" || field === "description") {
          fieldErrors[field] = issue.message;
        }
      }
      setErrors(fieldErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const res = await createProject(orgId, result.data);
      if (!res.success) {
        toast.add({
          type: "error",
          title: `${res.errormessage || "Could not create project"}`,
          description: res.errormessage || "Please try again.",
        });
        return;
      }

      toast.add({
        type: "success",
        title: "Project created",
        description: `${result.data.name} is ready to use.`,
      });
      resetForm();
      setOpen(false);
    } catch (error) {
      toast.add({
        type: "error",
        title: "Could not create project",
        description: "Please try again.",
      });
      console.error("Create project error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogTrigger
        render={
          <Button size="lg" className="w-full rounded-xl sm:w-auto">
            <FolderPlus />
            Create project
          </Button>
        }
      />

      <AlertDialogContent className="w-[calc(100vw-2rem)] max-w-md">
        <form onSubmit={handleSubmit}>
          <AlertDialogHeader>
            <AlertDialogTitle>Create project</AlertDialogTitle>
            <AlertDialogDescription>
              Add a name and an optional description for your project.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="mt-5 flex flex-col gap-5">
            <Field data-invalid={Boolean(errors.name)}>
              <FieldLabel htmlFor="project-name">
                Project name <span className="text-destructive">*</span>
              </FieldLabel>
              <Input
                id="project-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="e.g. Mobile app redesign"
                maxLength={80}
                aria-invalid={Boolean(errors.name)}
                autoFocus
              />
              {errors.name && <FieldError>{errors.name}</FieldError>}
            </Field>

            <Field data-invalid={Boolean(errors.description)}>
              <FieldLabel htmlFor="project-description">
                Description{" "}
                <span className="text-muted-foreground">(optional)</span>
              </FieldLabel>
              <textarea
                id="project-description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="What are you building?"
                maxLength={500}
                rows={4}
                aria-invalid={Boolean(errors.description)}
                className="w-full resize-none rounded-xl border border-transparent bg-input/50 px-3 py-2.5 text-sm outline-none transition-[color,box-shadow,background-color] placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20"
              />
              <div className="flex items-center justify-between gap-3">
                {errors.description ? (
                  <FieldError>{errors.description}</FieldError>
                ) : (
                  <span />
                )}
                <span className="shrink-0 text-xs text-muted-foreground">
                  {description.length}/500
                </span>
              </div>
            </Field>
          </div>

          <AlertDialogFooter className="mt-6">
            <AlertDialogCancel disabled={isSubmitting}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              type="submit"
              disabled={!name.trim() || isSubmitting}
              className="rounded-xl"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="animate-spin" />
                  Creating...
                </>
              ) : (
                "Create project"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
