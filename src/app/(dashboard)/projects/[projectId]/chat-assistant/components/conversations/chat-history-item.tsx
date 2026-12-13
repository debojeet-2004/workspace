"use client";

import Link from "next/link";
import { MessageCircle, Pin } from "lucide-react";

import ChatHistoryItemMenu from "./chat-history-item-menu";

export interface ChatConversation {
  id: string;
  title: string | null;
  updatedAt: Date | string;
  pinned?: boolean | null;
}

interface ChatHistoryItemProps {
  conversation: ChatConversation;
  isSelected?: boolean;
  basePath: string; // e.g. /projects/[projectId]/chat-assistant
  onNavigate?: () => void; // lets the history popover close
  onTogglePin: (conversationId: string) => void;
  onDelete: (conversationId: string) => void;
}

export default function ChatHistoryItem({
  conversation,
  isSelected = false,
  basePath,
  onNavigate,
  onTogglePin,
  onDelete,
}: ChatHistoryItemProps) {
  const title = conversation.title?.trim() || "Untitled conversation";
  const isPinned = conversation.pinned ?? false;

  return (
    <li
      data-selected={isSelected}
      className="group flex min-w-0 items-center gap-1 rounded-xl border border-transparent px-2 transition-colors hover:bg-accent/70 data-[selected=true]:border-border/70 data-[selected=true]:bg-accent"
    >
      <Link
        href={`${basePath}/${conversation.id}`}
        aria-current={isSelected ? "page" : undefined}
        onClick={onNavigate}
        className="flex min-w-0 flex-1 items-center gap-3 rounded-lg py-2.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <MessageCircle
          aria-hidden="true"
          className="size-[18px] shrink-0 text-muted-foreground"
          strokeWidth={1.7}
        />
        <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground/90">
          {title}
        </span>
        {isPinned && (
          <Pin
            aria-label="Pinned"
            className="size-3.5 shrink-0 -rotate-45 text-primary"
          />
        )}
      </Link>
      <ChatHistoryItemMenu
        conversationTitle={title}
        isPinned={isPinned}
        onTogglePin={() => onTogglePin(conversation.id)}
        onDelete={() => onDelete(conversation.id)}
      />
    </li>
  );
}
