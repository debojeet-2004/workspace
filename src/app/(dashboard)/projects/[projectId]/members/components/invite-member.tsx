"use client";

import * as React from "react";
import { Loader2, UserRoundPlus } from "lucide-react";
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
import { addProjectMember } from "../action";

type InviteRole = "project_manager" | "developer" | "viewer";

type InviteMemberProps = {
  orgId: string;
  projectId: string;
};

const ROLE_OPTIONS: { value: InviteRole; label: string }[] = [
  { value: "project_manager", label: "Project manager" },
  { value: "developer", label: "Developer" },
  { value: "viewer", label: "Viewer" },
];

const inviteEmailSchema = z.email("Enter a valid email address.");

export function InviteMember({ orgId, projectId }: InviteMemberProps) {
  const [open, setOpen] = React.useState(false);
  const [email, setEmail] = React.useState("");
  const [role, setRole] = React.useState<InviteRole>("viewer");
  const [emailError, setEmailError] = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  function resetForm() {
    setEmail("");
    setRole("viewer");
    setEmailError("");
  }

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (!nextOpen && !isSubmitting) resetForm();
  }

  async function handleInvite(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsedEmail = inviteEmailSchema.safeParse(email.trim());
    if (!parsedEmail.success) {
      setEmailError(
        parsedEmail.error.issues[0]?.message ||
          "Enter a valid email address.",
      );
      return;
    }

    setEmailError("");
    setIsSubmitting(true);

    try {
      const result = await addProjectMember(
        orgId,
        projectId,
        parsedEmail.data,
        role,
      );

      if (!result.success) {
        // Close first so the overlay does not blur the toast.
        setOpen(false);
        toast.add({
          type: "error",
          title: "Could not send invitation",
          description: result.errormessage,
        });
        return;
      }

      // Close first so the overlay does not blur the toast.
      resetForm();
      setOpen(false);
      toast.add({
        type: "success",
        title: "Invitation sent",
        description: `We emailed ${parsedEmail.data}.`,
      });
    } catch (error) {
      console.error("Invite member error:", error);
      setOpen(false);
      toast.add({
        type: "error",
        title: "Could not send invitation",
        description: "Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogTrigger
        render={
          <Button
            className="h-10 self-start rounded-xl px-4 shadow-sm sm:self-auto"
            size="sm"
          >
            <UserRoundPlus className="size-4" />
            Invite member
          </Button>
        }
      />

      <AlertDialogContent className="w-[calc(100vw-2rem)] max-w-md">
        <form onSubmit={handleInvite}>
          <AlertDialogHeader>
            <AlertDialogTitle>Invite a member</AlertDialogTitle>
            <AlertDialogDescription>
              They will get an email with a link to join this project.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="mt-5 flex flex-col gap-5">
            <Field data-invalid={Boolean(emailError)}>
              <FieldLabel htmlFor="invite-email">
                Email <span className="text-destructive">*</span>
              </FieldLabel>
              <Input
                id="invite-email"
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setEmailError("");
                }}
                aria-invalid={Boolean(emailError)}
                disabled={isSubmitting}
                autoFocus
              />
              {emailError && <FieldError>{emailError}</FieldError>}
            </Field>

            <Field>
              <FieldLabel htmlFor="invite-role">Role</FieldLabel>
              <Select
                value={role}
                onValueChange={(value) => setRole(value as InviteRole)}
                disabled={isSubmitting}
              >
                <SelectTrigger
                  id="invite-role"
                  className="w-full rounded-xl bg-input/50"
                >
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent>
                  {ROLE_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </div>

          <AlertDialogFooter className="mt-6">
            <AlertDialogCancel
              disabled={isSubmitting}
              className="rounded-xl"
            >
              Cancel
            </AlertDialogCancel>
            <Button
              type="submit"
              disabled={isSubmitting || !email.trim()}
              className="rounded-xl"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="animate-spin" />
                  Sending...
                </>
              ) : (
                "Send invite"
              )}
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}