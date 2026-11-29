
"use client";

import {
  CalendarDays,
  Code2,
  Copy,
  Crown,
  Ellipsis,
  Eye,
  Mars,
  Venus,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "@/components/ui/toast";
import type { MemberRole } from "./member-types";
import type { Member } from "../action";

const roleStyles: Record<MemberRole, string> = {
  project_manager:
    "bg-violet-50 text-violet-700 ring-violet-200/80 dark:bg-violet-950/40 dark:text-violet-300 dark:ring-violet-900",
  developer:
    "bg-emerald-50 text-emerald-700 ring-emerald-200/80 dark:bg-emerald-950/40 dark:text-emerald-300 dark:ring-emerald-900",
  viewer: "bg-muted text-muted-foreground ring-border",
};

const roleLabels: Record<MemberRole, string> = {
  project_manager: "Project Manager",
  developer: "Developer",
  viewer: "Viewer",
};

async function copyEmail(email: string) {
  try {
    await navigator.clipboard.writeText(email);
    toast.add({
      type: "success",
      title: "Email copied",
      description: `${email} is ready to paste.`,
    });
  } catch (error) {
    console.error("Could not copy member email:", error);
    toast.add({
      type: "error",
      title: "Could not copy email",
      description: "Clipboard access is unavailable in this browser.",
    });
  }
}

function RoleBadge({ role }: { role: MemberRole }) {
  const Icon =
    role === "project_manager" ? Crown : role === "developer" ? Code2 : Eye;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ring-1 ring-inset ${roleStyles[role]}`}
    >
      <Icon className="size-3" />
      {roleLabels[role]}
    </span>
  );
}

function GenderBadge({ gender }: { gender: string | null }) {
  if (!gender) {
    return (
      <span className="text-xs text-muted-foreground">Not specified</span>
    );
  }

  const normalizedGender = gender.toLowerCase();
  const isMale = normalizedGender === "male";
  const isFemale = normalizedGender === "female";

  if (!isMale && !isFemale) {
    return (
      <span className="text-xs text-muted-foreground">{gender}</span>
    );
  }

  const Icon = isMale ? Mars : Venus;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ring-1 ring-inset ${
        isMale
          ? "bg-sky-50 text-sky-700 ring-sky-200/80 dark:bg-sky-950/40 dark:text-sky-300 dark:ring-sky-900"
          : "bg-pink-50 text-pink-700 ring-pink-200/80 dark:bg-pink-950/40 dark:text-pink-300 dark:ring-pink-900"
      }`}
    >
      <Icon className="size-3" />
      {gender}
    </span>
  );
}

function formatJoinedDate(date: Date) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(date));
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export function MembersTable({ members }: { members: Member[] }) {
  if (members.length === 0) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center border-t border-border/70 px-6 text-center">
        <div className="mb-3 flex size-11 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
          <Eye className="size-5" />
        </div>
        <p className="text-sm font-medium">No members found</p>
        <p className="mt-1 max-w-xs text-xs leading-5 text-muted-foreground">
          Try a different search or role filter.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto border-y border-border/70">
      <table className="w-full min-w-[760px] border-collapse text-left">
        <thead>
          <tr className="bg-muted/35 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            <th className="w-[42%] px-5 py-3.5">Member</th>
            <th className="px-3 py-3.5">Gender</th>
            <th className="px-3 py-3.5">Role</th>
            <th className="px-3 py-3.5">Joined</th>
            <th className="w-12 px-2 py-3.5">
              <span className="sr-only">Member actions</span>
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-border/60">
          {members.map((member) => (
            <tr className="transition-colors hover:bg-muted/25" key={member.id}>
              <td className="px-5 py-3">
                <div className="flex items-center gap-3">
                  <Avatar aria-label={member.userName} className="size-10">
                    {member.userImage && (
                      <AvatarImage
                        src={member.userImage}
                        alt={member.userName}
                      />
                    )}
                    <AvatarFallback className="bg-indigo-50 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300">
                      {getInitials(member.userName)}
                    </AvatarFallback>
                  </Avatar>

                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium text-foreground">
                      {member.userName}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      {member.userEmail}
                    </p>
                  </div>
                </div>
              </td>

              <td className="px-3 py-3">
                <GenderBadge gender={member.userGender} />
              </td>

              <td className="px-3 py-3">
                <RoleBadge role={member.role} />
              </td>

              <td className="px-3 py-3">
                <span className="inline-flex items-center gap-2 whitespace-nowrap text-xs text-foreground/80">
                  <CalendarDays className="size-3.5 text-muted-foreground" />
                  {formatJoinedDate(member.joinedAt)}
                </span>
              </td>

              <td className="px-2 py-3">
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <Button
                        aria-label={`Actions for ${member.userName}`}
                        className="size-8 rounded-lg text-muted-foreground hover:text-foreground"
                        size="icon-sm"
                        variant="ghost"
                      />
                    }
                  >
                    <Ellipsis className="size-4" />
                  </DropdownMenuTrigger>

                  <DropdownMenuContent align="end" className="w-44">
                    <DropdownMenuItem
                      onClick={() => {
                        void copyEmail(member.userEmail);
                      }}
                    >
                      <Copy className="size-3.5" />
                      Copy email
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
