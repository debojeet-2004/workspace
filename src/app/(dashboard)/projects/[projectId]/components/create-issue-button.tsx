"use client";

import * as React from "react";
import { Loader2, Plus } from "lucide-react";
import { z } from "zod";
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
import { createIssue } from "../actions/action";
import { useRouter } from "next/navigation";

export const issueTypeEnum = ["bug", "feature", "improvement"] as const;
export const issueStatusEnum = [
  "cancled",
  "todo",
  "in_progress",
  "review",
  "completed",
] as const;
export const issuePriorityEnum = ["low", "medium", "high", "urgent"] as const;

export type IssueType = (typeof issueTypeEnum)[number];
export type IssueStatus = (typeof issueStatusEnum)[number];
export type IssuePriority = (typeof issuePriorityEnum)[number];

const issueSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Issue title must be at least 3 characters.")
    .max(200, "Issue title must be 200 characters or fewer."),
  content: z.string().max(20000, "Content must be 20,000 characters or fewer."),
  status: z.enum(issueStatusEnum),
  type: z.enum(issueTypeEnum),
  priority: z.enum(issuePriorityEnum),
  deadline: z.string(),
});

export function CreateIssueButton({
  className,
  label = "Create issue",
  orgId,
  projectId,
}: {
  className?: string;
  label?: string;
  orgId: string;
  projectId: string;
}) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [form, setForm] = React.useState({
    title: "",
    content: "",
    status: "todo" as IssueStatus,
    type: "feature" as IssueType,
    priority: "medium" as IssuePriority,
    deadline: "",
  });
  const [titleError, setTitleError] = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const resetForm = () => {
    setForm({
      title: "",
      content: "",
      status: "todo",
      type: "feature",
      priority: "medium",
      deadline: "",
    });
    setTitleError("");
  };

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen && !isSubmitting) resetForm();
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = issueSchema.safeParse(form);

    if (!result.success) {
      const titleIssue = result.error.issues.find((issue) =>
        issue.path.includes("title"),
      );
      setTitleError(titleIssue?.message || "");
      return;
    }

    setTitleError("");
    setIsSubmitting(true);

    try {
      const response = await createIssue({
        orgId,
        projectId,
        issue: {
          ...result.data,
          deadline: result.data.deadline || undefined,
        },
      });

      toast.add({
        type: "success",
        title: "Issue created",
        description:
          response.message || `${result.data.title} was added to the board.`,
      });
      resetForm();
      setOpen(false);
      router.refresh();
    } catch (error) {
      toast.add({
        type: "error",
        title: "Could not create issue",
        description: "Please try again.",
      });
      console.error("Create issue error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogTrigger
        render={
          <Button size="sm" className={className || "rounded-xl"}>
            <Plus />
            {label}
          </Button>
        }
      />

      <AlertDialogContent className="w-[calc(100vw-2rem)] max-w-lg">
        <form onSubmit={handleSubmit}>
          <AlertDialogHeader>
            <AlertDialogTitle>Create issue</AlertDialogTitle>
            <AlertDialogDescription>
              Add a tracked item to this project.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field data-invalid={Boolean(titleError)} className="sm:col-span-2">
              <FieldLabel htmlFor="issue-title">
                Title <span className="text-destructive">*</span>
              </FieldLabel>
              <Input
                id="issue-title"
                value={form.title}
                onChange={(event) => {
                  setForm((current) => ({
                    ...current,
                    title: event.target.value,
                  }));
                  setTitleError("");
                }}
                placeholder="Summarize the issue"
                maxLength={120}
                aria-invalid={Boolean(titleError)}
                autoFocus
              />
              {titleError && <FieldError>{titleError}</FieldError>}
            </Field>

            <Field className="sm:col-span-2">
              <FieldLabel htmlFor="issue-content">
                Content{" "}
                <span className="text-muted-foreground">(optional)</span>
              </FieldLabel>
              <textarea
                id="issue-content"
                value={form.content}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    content: event.target.value,
                  }))
                }
                placeholder="Add context or acceptance criteria"
                rows={4}
                className="w-full resize-none rounded-xl border border-transparent bg-input/50 px-3 py-2.5 text-sm outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground focus:border-ring focus:ring-3 focus:ring-ring/30"
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="issue-status">Status</FieldLabel>
              <select
                id="issue-status"
                value={form.status}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    status: event.target.value as IssueStatus,
                  }))
                }
                className="h-9 w-full rounded-xl border border-transparent bg-input/50 px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30"
              >
                {issueStatusEnum.map((status) => (
                  <option key={status} value={status}>
                    {status.replaceAll("_", " ")}
                  </option>
                ))}
              </select>
            </Field>

            <Field>
              <FieldLabel htmlFor="issue-type">Type</FieldLabel>
              <select
                id="issue-type"
                value={form.type}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    type: event.target.value as IssueType,
                  }))
                }
                className="h-9 w-full rounded-xl border border-transparent bg-input/50 px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30"
              >
                {issueTypeEnum.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </Field>

            <Field>
              <FieldLabel htmlFor="issue-priority">Priority</FieldLabel>
              <select
                id="issue-priority"
                value={form.priority}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    priority: event.target.value as IssuePriority,
                  }))
                }
                className="h-9 w-full rounded-xl border border-transparent bg-input/50 px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30"
              >
                {issuePriorityEnum.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>
            </Field>

            <Field>
              <FieldLabel htmlFor="issue-deadline">
                Deadline{" "}
                <span className="text-muted-foreground">(optional)</span>
              </FieldLabel>
              <Input
                id="issue-deadline"
                type="date"
                value={form.deadline}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    deadline: event.target.value,
                  }))
                }
              />
            </Field>
          </div>

          <AlertDialogFooter className="mt-6">
            <AlertDialogCancel disabled={isSubmitting} className="rounded-xl">
              Cancel
            </AlertDialogCancel>
            <Button
              type="submit"
              disabled={!form.title.trim() || isSubmitting}
              className="rounded-xl"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="animate-spin" />
                  Creating...
                </>
              ) : (
                "Create"
              )}
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
