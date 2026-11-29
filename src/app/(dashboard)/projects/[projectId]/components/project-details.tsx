"use client";

import * as React from "react";
import { Check, Pencil } from "lucide-react";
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
import { updateProject } from "../actions/action";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type ProjectStatus =
  "planning" | "active" | "completed" | "on_hold" | "cancelled";

export type ProjectDetailsData = {
  id: string;
  name: string;
  slug: string;
  status: ProjectStatus;
  description: string;
  createdBy: string;
  memberRole?: "project_manager" | "developer" | "viewer";
};

const statusStyles: Record<ProjectStatus, string> = {
  planning: "border-border bg-muted/50 text-muted-foreground",
  active: "border-primary/20 bg-primary/[0.08] text-primary",
  completed: "border-emerald-500/20 bg-emerald-500/[0.08] text-emerald-500",
  on_hold: "border-amber-500/20 bg-amber-500/[0.08] text-amber-500",
  cancelled: "border-destructive/20 bg-destructive/[0.08] text-destructive",
};

const statusLabels: Record<ProjectStatus, string> = {
  planning: "Planning",
  active: "Active",
  completed: "Completed",
  on_hold: "On hold",
  cancelled: "Cancelled",
};

export function ProjectDetails({
  orgId,
  project,
}: {
  orgId: string;
  project: ProjectDetailsData;
}) {
  const [open, setOpen] = React.useState(false);
  const [currentProject, setCurrentProject] =
    React.useState<ProjectDetailsData>(project);
  const [form, setForm] = React.useState(project);
  const [nameError, setNameError] = React.useState("");
  const [isSaving, setIsSaving] = React.useState(false);

  const canEdit = project.memberRole === "project_manager";

  const resetForm = () => {
    setForm(currentProject);
    setNameError("");
  };

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);

    if (nextOpen) {
      resetForm();
    }
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!form.name.trim()) {
      setNameError("Project name is required.");
      return;
    }

    setNameError("");
    setIsSaving(true);

    try {
      const response = await updateProject({
        orgId,
        projectId: project.id,
        data: form,
      });

      if (!response.success) {
        toast.add({
          type: "error",
          title: "Could not update project",
          description: response.errormessage ?? "Please try again.",
        });
        return;
      }

      setCurrentProject({
        ...response.data,
        id: project.id,
        description: response.data.description ?? "",
      });

      toast.add({
        type: "success",
        title: "Project updated",
        description: "Your project details have been saved.",
      });

      setOpen(false);
    } catch (error) {
      console.error("Update project error:", error);

      toast.add({
        type: "error",
        title: "Could not update project",
        description: "Please try again.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className="h-full rounded-2xl border border-border/70 bg-card shadow-sm">
      <div className="flex items-start justify-between gap-4 border-b border-border/70 px-4 py-4 sm:px-5">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-primary/80">
            Project details
          </p>

          <h1 className="mt-1 truncate text-lg font-semibold tracking-tight sm:text-xl">
            {currentProject.name}
          </h1>
        </div>

        {canEdit && (
          <AlertDialog open={open} onOpenChange={handleOpenChange}>
            <AlertDialogTrigger
              render={
                <Button
                  variant="outline"
                  size="icon"
                  className="shrink-0 rounded-xl"
                  aria-label="Edit project details"
                >
                  <Pencil className="size-4" />
                </Button>
              }
            />

            <AlertDialogContent className="w-[calc(100vw-2rem)] max-w-lg">
              <form onSubmit={handleSave}>
                <AlertDialogHeader>
                  <AlertDialogTitle>Edit project details</AlertDialogTitle>

                  <AlertDialogDescription>
                    Update the project information. The slug is generated and
                    cannot be changed.
                  </AlertDialogDescription>
                </AlertDialogHeader>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <Field data-invalid={Boolean(nameError)}>
                    <FieldLabel htmlFor="edit-project-name">
                      Name <span className="text-destructive">*</span>
                    </FieldLabel>

                    <Input
                      id="edit-project-name"
                      value={form.name}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          name: event.target.value,
                        }))
                      }
                      maxLength={80}
                      aria-invalid={Boolean(nameError)}
                      autoFocus
                    />

                    {nameError && <FieldError>{nameError}</FieldError>}
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="edit-project-slug">Slug</FieldLabel>

                    <Input
                      id="edit-project-slug"
                      value={form.slug}
                      disabled
                      className="opacity-70"
                    />
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="edit-project-status">
                      Status
                    </FieldLabel>

                    <Select
                      value={form.status}
                      onValueChange={(value) =>
                        setForm((current) => ({
                          ...current,
                          status: value as ProjectStatus,
                        }))
                      }
                    >
                      <SelectTrigger
                        id="edit-project-status"
                        className="w-full rounded-xl bg-input/50"
                      >
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>

                      <SelectContent>
                        <SelectItem value="planning">Planning</SelectItem>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="on_hold">On hold</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="edit-project-created-by">
                      Created by
                    </FieldLabel>

                    <Input
                      id="edit-project-created-by"
                      value={form.createdBy}
                      disabled
                      className="opacity-70"
                    />
                  </Field>

                  <Field className="sm:col-span-2">
                    <FieldLabel htmlFor="edit-project-description">
                      Description{" "}
                      <span className="text-muted-foreground">(optional)</span>
                    </FieldLabel>

                    <textarea
                      id="edit-project-description"
                      value={form.description}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          description: event.target.value,
                        }))
                      }
                      maxLength={500}
                      rows={4}
                      className="w-full resize-none rounded-xl border border-transparent bg-input/50 px-3 py-2.5 text-sm outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground focus:border-ring focus:ring-3 focus:ring-ring/30"
                    />

                    <span className="self-end text-xs text-muted-foreground">
                      {form.description.length}/500
                    </span>
                  </Field>
                </div>

                <AlertDialogFooter className="mt-6">
                  <AlertDialogCancel disabled={isSaving} className="rounded-xl">
                    Cancel
                  </AlertDialogCancel>

                  <Button
                    type="submit"
                    disabled={!form.name.trim() || isSaving}
                    className="rounded-xl"
                  >
                    {isSaving ? (
                      "Saving..."
                    ) : (
                      <>
                        <Check />
                        Save
                      </>
                    )}
                  </Button>
                </AlertDialogFooter>
              </form>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>

      <dl className="grid gap-4 px-4 py-4 sm:grid-cols-2 sm:px-5">
        <div className="min-w-0">
          <dt className="text-xs font-medium text-muted-foreground">Status</dt>

          <dd className="mt-1.5">
            <span
              className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${statusStyles[currentProject.status]}`}
            >
              {statusLabels[currentProject.status]}
            </span>
          </dd>
        </div>

        <div className="min-w-0">
          <dt className="text-xs font-medium text-muted-foreground">
            Created by
          </dt>

          <dd className="mt-1.5 truncate text-sm font-medium">
            {currentProject.createdBy}
          </dd>
        </div>

        <div className="min-w-0 sm:col-span-2">
          <dt className="text-xs font-medium text-muted-foreground">
            Description
          </dt>

          <dd className="mt-1.5 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
            {currentProject.description || "No description added."}
          </dd>
        </div>
      </dl>
    </section>
  );
}
