"use client";

import ChatHistoryItem, { type ChatConversation } from "./chat-history-item";

interface ChatHistorySectionProps {
  title: string;
  conversations: ChatConversation[];
  selectedConversationId?: string | null;
  basePath: string;
  onNavigate?: () => void;
  onTogglePin: (conversationId: string) => void;
  onDeleteConversation: (conversationId: string) => void;
}

export default function ChatHistorySection({
  title,
  conversations,
  selectedConversationId,
  basePath,
  onNavigate,
  onTogglePin,
  onDeleteConversation,
}: ChatHistorySectionProps) {
  if (conversations.length === 0) {
    return null;
  }

  return (
    <section aria-label={title} className="space-y-2">
      <h2 className="px-2 text-xs font-semibold tracking-wide text-muted-foreground">
        {title}
      </h2>
      <ul className="space-y-1">
        {conversations.map((conversation) => (
          <ChatHistoryItem
            key={conversation.id}
            conversation={conversation}
            isSelected={conversation.id === selectedConversationId}
            basePath={basePath}
            onNavigate={onNavigate}
            onTogglePin={onTogglePin}
            onDelete={onDeleteConversation}
          />
        ))}
      </ul>
    </section>
  );
}
