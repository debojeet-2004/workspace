"use client";

import { useState } from "react";
import { Popover } from "@base-ui/react/popover";
import { History, MessageSquareText } from "lucide-react";

import { Button } from "@/components/ui/button";

import ChatHistorySection from "./chat-history-section";
import type { ChatConversation } from "./chat-history-item";
import NewChatButton from "./new-chat-button";

interface ChatHistoryProps {
  conversations: ChatConversation[];
  selectedConversationId?: string | null;
  basePath: string; // e.g. /projects/[projectId]/chat-assistant, used to build links
  onTogglePin: (conversationId: string) => void;
  onDeleteConversation: (conversationId: string) => void;
}

type ConversationGroups = {
  pinned: ChatConversation[];
  today: ChatConversation[];
  yesterday: ChatConversation[];
  past: ChatConversation[];
};

function groupConversations(
  conversations: ChatConversation[],
): ConversationGroups {
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const groups: ConversationGroups = {
    pinned: [],
    today: [],
    yesterday: [],
    past: [],
  };

  for (const conversation of conversations) {
    if (conversation.pinned) {
      groups.pinned.push(conversation);
      continue;
    }

    const updatedAt =
      conversation.updatedAt instanceof Date
        ? conversation.updatedAt
        : new Date(conversation.updatedAt);

    if (Number.isNaN(updatedAt.getTime())) {
      groups.past.push(conversation);
    } else if (updatedAt.toDateString() === today.toDateString()) {
      groups.today.push(conversation);
    } else if (updatedAt.toDateString() === yesterday.toDateString()) {
      groups.yesterday.push(conversation);
    } else {
      groups.past.push(conversation);
    }
  }

  for (const group of Object.values(groups)) {
    group.sort((a, b) => {
      const aTime = new Date(a.updatedAt).getTime();
      const bTime = new Date(b.updatedAt).getTime();
      return (
        (Number.isNaN(bTime) ? 0 : bTime) - (Number.isNaN(aTime) ? 0 : aTime)
      );
    });
  }

  return groups;
}

export default function ChatHistory({
  conversations,
  selectedConversationId,
  basePath,
  onTogglePin,
  onDeleteConversation,
}: ChatHistoryProps) {
  const [isOpen, setIsOpen] = useState(false);
  const groups = groupConversations(conversations);

  // Items and the new chat button are links now, so we only need to close the popover
  function handleNavigate() {
    setIsOpen(false);
  }

  return (
    <Popover.Root open={isOpen} onOpenChange={setIsOpen}>
      <Popover.Trigger
        render={
          <Button
            type="button"
            variant="outline"
            aria-label="Open chat history"
            className="rounded-xl"
          />
        }
      >
        <History aria-hidden="true" />
        Chat history
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner
          side="bottom"
          align="start"
          sideOffset={8}
          className="z-50 w-[min(22rem,calc(100vw-2rem))]"
        >
          <Popover.Popup className="flex max-h-[min(35rem,calc(100dvh-8rem))] min-h-0 flex-col overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-xl outline-none">
            <header className="flex items-center gap-2.5 px-4 py-4">
              <History
                aria-hidden="true"
                className="size-[18px] text-muted-foreground"
                strokeWidth={1.8}
              />
              <Popover.Title className="text-sm font-semibold tracking-tight">
                Conversation History
              </Popover.Title>
            </header>

            <div className="px-4 pb-4">
              <NewChatButton basePath={basePath} onNavigate={handleNavigate} />
            </div>

            <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-3 pb-4">
              {conversations.length === 0 ? (
                <div className="flex w-full flex-col items-center justify-center gap-2 px-2 py-6 text-muted-foreground">
                  <MessageSquareText className="size-6 opacity-50" />
                  <p className="text-sm">
                    Your conversations will appear here.
                  </p>
                </div>
              ) : (
                <>
                  <ChatHistorySection
                    title="Pinned"
                    conversations={groups.pinned}
                    selectedConversationId={selectedConversationId}
                    basePath={basePath}
                    onNavigate={handleNavigate}
                    onTogglePin={onTogglePin}
                    onDeleteConversation={onDeleteConversation}
                  />
                  <ChatHistorySection
                    title="Today"
                    conversations={groups.today}
                    selectedConversationId={selectedConversationId}
                    basePath={basePath}
                    onNavigate={handleNavigate}
                    onTogglePin={onTogglePin}
                    onDeleteConversation={onDeleteConversation}
                  />
                  <ChatHistorySection
                    title="Yesterday"
                    conversations={groups.yesterday}
                    selectedConversationId={selectedConversationId}
                    basePath={basePath}
                    onNavigate={handleNavigate}
                    onTogglePin={onTogglePin}
                    onDeleteConversation={onDeleteConversation}
                  />
                  <ChatHistorySection
                    title="Past conversations"
                    conversations={groups.past}
                    selectedConversationId={selectedConversationId}
                    basePath={basePath}
                    onNavigate={handleNavigate}
                    onTogglePin={onTogglePin}
                    onDeleteConversation={onDeleteConversation}
                  />
                </>
              )}
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
