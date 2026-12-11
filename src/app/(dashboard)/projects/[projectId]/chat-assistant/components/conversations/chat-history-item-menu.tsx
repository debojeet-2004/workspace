"use client";

import { useState } from "react";
import { MoreHorizontal, Pin, PinOff, Trash2 } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import DeleteConversationDialog from "./delete-conversation-dialog";

interface ChatHistoryItemMenuProps {
  conversationTitle: string;
  isPinned: boolean;
  onTogglePin: () => void;
  onDelete: () => void;
}

export default function ChatHistoryItemMenu({
  conversationTitle,
  isPinned,
  onTogglePin,
  onDelete,
}: ChatHistoryItemMenuProps) {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  function handleDeleteConversation() {
    // Add the server action for deleting this conversation here.
    onDelete();
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={`Actions for ${conversationTitle}`}
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground opacity-70 transition-colors hover:bg-accent hover:text-foreground focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-popup-open:bg-accent data-popup-open:text-foreground sm:opacity-0 sm:group-hover:opacity-100"
        >
          <MoreHorizontal aria-hidden="true" className="size-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuItem onClick={onTogglePin}>
            {isPinned ? (
              <PinOff aria-hidden="true" />
            ) : (
              <Pin aria-hidden="true" />
            )}
            {isPinned ? "Unpin conversation" : "Pin conversation"}
          </DropdownMenuItem>
          <DropdownMenuItem
            variant="destructive"
            onClick={() => setIsDeleteDialogOpen(true)}
          >
            <Trash2 aria-hidden="true" />
            Delete 
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <DeleteConversationDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        conversationTitle={conversationTitle}
        onConfirm={handleDeleteConversation}
      />
    </>
  );
}
