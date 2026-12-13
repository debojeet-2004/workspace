"use client";

import { useEffect, useMemo, useRef } from "react";

import { ChatEmptyState, type ChatSuggestion } from "./chat-empty-state";
import { ChatMessageItem, type ChatMessage } from "./chat-mssg-items";
import { ChatTypingIndicator } from "./chat-typing-indicator";

interface ChatThreadProps {
  messages: ChatMessage[];
  isReplying?: boolean;
  onSelectPrompt: (prompt: string) => void;
  suggestions?: ChatSuggestion[];
}

export function ChatThread({
  messages,
  isReplying = false,
  onSelectPrompt,
  suggestions,
}: ChatThreadProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  // Oldest first, using the DB's messageIndex (unique per session)
  const sortedMessages = useMemo(
    () => [...messages].sort((a, b) => a.messageIndex - b.messageIndex),
    [messages],
  );

  // Keep the newest message (or the typing indicator) in view
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    bottomRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "end",
    });
  }, [sortedMessages.length, isReplying]);

  if (sortedMessages.length === 0) {
    return (
      <div className="flex-1 overflow-y-auto">
        <ChatEmptyState
          suggestions={suggestions}
          onSelectPrompt={onSelectPrompt}
        />
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <div
        role="log"
        aria-live="polite"
        className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6"
      >
        {sortedMessages.map((message) => (
          <ChatMessageItem key={message.id} message={message} />
        ))}

        {isReplying && <ChatTypingIndicator />}

        <div ref={bottomRef} />
      </div>
    </div>
  );
}
