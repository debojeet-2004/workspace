"use client";

import Link from "next/link";
import { Plus } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface NewChatButtonProps {
  basePath: string; // e.g. /projects/[projectId]/chat-assistant
  onNavigate?: () => void; // lets the history popover close
}

export default function NewChatButton({
  basePath,
  onNavigate,
}: NewChatButtonProps) {
  return (
    <Link
      href={basePath}
      onClick={onNavigate}
      className={cn(buttonVariants({ size: "lg" }), "w-full rounded-xl")}
    >
      <Plus aria-hidden="true" />
      New conversation
    </Link>
  );
}
