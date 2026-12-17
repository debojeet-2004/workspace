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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/components/ui/toast";
import { useRouter } from "next/navigation";
import {
  issueTypeEnum,
  issueStatusEnum,
  issuePriorityEnum,
} from "@/database/schema";
import { createIssue } from "../../actions/action";

export type IssueType = (typeof issueTypeEnum.enumValues)[number];

export type IssueStatus = (typeof issueStatusEnum.enumValues)[number];

export type IssuePriority = (typeof issuePriorityEnum.enumValues)[number];

const issueSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Issue title must be at least 3 characters.")
    .max(200, "Issue title must be 200 characters or fewer."),
  content: z.string().max(20000, "Content must be 20,000 characters or fewer."),
  status: z.enum(issueStatusEnum.enumValues),
  type: z.enum(issueTypeEnum.enumValues),
  priority: z.enum(issuePriorityEnum.enumValues),
  deadline: z.string(),
});

export type CreatedIssuePayload = {
  id: string;
  title: string;
  content?: string | null;
  status: IssueStatus;
  type: IssueType;
  priority: IssuePriority;
  deadline: string | null;
  createdBy: string | null;
  userAvator: string | null;
};

export function CreateIssueButton({
  className,
  label = "Create issue",
  orgId,
  projectId,
  revalidate,
  onCreated,
}: {
  className?: string;
  label?: string;
  orgId: string;
  projectId: string;
  revalidate: string;
  onCreated?: (issue: CreatedIssuePayload) => void | Promise<void>;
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
          deadline: result.data.deadline
            ? new Date(result.data.deadline)
            : null,
        },
        revalidate,
      });

      if (!response.success) {
        toast.add({
          type: "error",
          title: "Could not create issue",
          description: response.errormessage || "Please try again.",
        });
        return;
      }

      const createdIssue: CreatedIssuePayload = {
        id: response.data.id,
        title: response.data.title,
        content: response.data.content,
        status: response.data.status,
        type: response.data.type,
        priority: response.data.priority,
        deadline: response.data.deadline
          ? new Date(response.data.deadline).toISOString().slice(0, 10)
          : null,
        createdBy: response.data.createdByName,
        userAvator: response.data.userAvator,
      };

      toast.add({
        type: "success",
        title: "Issue created",
        description: `${result.data.title} was added to the board.`,
      });
      resetForm();
      setOpen(false);
      void onCreated?.(createdIssue);
      if (!onCreated) {
        React.startTransition(() => {
          router.refresh();
        });
      }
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
                id="create-issue-description"
                value={form.content}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    content: event.target.value,
                  }))
                }
                placeholder="Add context for your team..."
                maxLength={1000}
                rows={4}
                className="w-full resize-none rounded-xl border border-transparent bg-input/50 px-3 py-2.5 text-sm outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground focus:border-ring focus:ring-3 focus:ring-ring/30"
              />

              <span className="self-end text-xs text-muted-foreground">
                {form.content.length}/1000
              </span>
            </Field>

            <Field>
              <FieldLabel htmlFor="issue-status">Status</FieldLabel>
              <Select
                value={form.status}
                onValueChange={(value) => {
                  const status = issueStatusEnum.enumValues.find(
                    (item) => item === value,
                  );
                  if (status) {
                    setForm((current) => ({ ...current, status }));
                  }
                }}
              >
                <SelectTrigger
                  id="issue-status"
                  className="w-full rounded-xl bg-input/50"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {issueStatusEnum.enumValues.map((status) => (
                    <SelectItem key={status} value={status}>
                      {status.replaceAll("_", " ")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>

            <Field>
              <FieldLabel htmlFor="issue-type">Type</FieldLabel>
              <Select
                value={form.type}
                onValueChange={(value) => {
                  const type = issueTypeEnum.enumValues.find(
                    (item) => item === value,
                  );
                  if (type) {
                    setForm((current) => ({ ...current, type }));
                  }
                }}
              >
                <SelectTrigger
                  id="issue-type"
                  className="w-full rounded-xl bg-input/50"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {issueTypeEnum.enumValues.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>

            <Field>
              <FieldLabel htmlFor="issue-priority">Priority</FieldLabel>
              <Select
                value={form.priority}
                onValueChange={(value) => {
                  const priority = issuePriorityEnum.enumValues.find(
                    (item) => item === value,
                  );
                  if (priority) {
                    setForm((current) => ({ ...current, priority }));
                  }
                }}
              >
                <SelectTrigger
                  id="issue-priority"
                  className="w-full rounded-xl bg-input/50"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {issuePriorityEnum.enumValues.map((priority) => (
                    <SelectItem key={priority} value={priority}>
                      {priority}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
