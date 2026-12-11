"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ChatHistory from "./conversations/chat-history";
import ChatComposer from "./chat-composer";
import { ChatThread } from "./thread/chat-thread";
import type { ChatMessage } from "./thread/chat-mssg-items";
import { ChatConversation } from "./conversations/chat-history-item";
// TODO: uncomment once the sendMessage server action is built in ../action
// import { sendMessage as sendMessageAction } from "../action";

interface ChatLayoutProps {
  orgId: string;
  projectId: string;
  conversationId: string | null; // comes from the URL (null = new chat)
  initialConversations: ChatConversation[];
  initialMessages: ChatMessage[]; // loaded on the server for the URL's conversation
}

function getNextMessageIndex(messages: ChatMessage[]) {
  return messages.length === 0
    ? 0
    : Math.max(...messages.map((m) => m.messageIndex)) + 1;
}

export default function ChatLayout({
  orgId,
  projectId,
  conversationId,
  initialConversations,
  initialMessages,
}: ChatLayoutProps) {
  const router = useRouter();
  const basePath = `/projects/${projectId}/chat-assistant`;

  const [conversations, setConversations] =
    useState<ChatConversation[]>(initialConversations);

  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);

  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastMessage, setLastMessage] = useState("");

  function handleTogglePin(id: string) {
    setConversations((current) =>
      current.map((conversation) =>
        conversation.id === id
          ? { ...conversation, pinned: !(conversation.pinned ?? false) }
          : conversation,
      ),
    );
  }

  function handleDeleteConversation(id: string) {
    setConversations((current) =>
      current.filter((conversation) => conversation.id !== id),
    );

    // If the open chat was deleted, go back to the new chat page
    if (id === conversationId) router.push(basePath);
  }

  // isRetry: the user message is already in the thread, so don't add it twice.
  async function sendMessage(message: string, { isRetry = false } = {}) {
    setLastMessage(message);
    setError(null);
    setIsGenerating(true);

    if (!isRetry) {
      // Optimistic: show the user's message right away
      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "user",
          content: message,
          messageIndex: getNextMessageIndex(current),
          createdAt: new Date(),
        },
      ]);
    }

    try {
      // TODO: Call the sendMessage server action, then uncomment:
      //
      // const result = await sendMessageAction({ orgId, projectId, conversationId, message });
      // if (!result.success) throw new Error(result.errormessage);
      //
      // setMessages((current) => [...current, result.data.assistantMessage]);
      //
      // New chat: the server created the session, so move the URL to it.
      // The page re-renders on the server, which reloads the history list,
      // and the key on <ChatLayout> remounts it with the saved messages.
      // if (!conversationId) {
      //   router.replace(`${basePath}/${result.data.conversationId}`);
      // }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to send message.",
      );
      throw err; // lets the composer keep the typed text
    } finally {
      setIsGenerating(false);
    }
  }

  function handleRetry() {
    if (!lastMessage) return;
    // Error is already shown through state, so swallow the rethrow here
    sendMessage(lastMessage, { isRetry: true }).catch(() => {});
  }

  function handleSelectPrompt(prompt: string) {
    if (isGenerating) return;
    sendMessage(prompt).catch(() => {});
  }

  return (
    <main className="flex h-[calc(100dvh-4rem)] flex-col">

      {/* Header */}
      <header className="flex items-center py-3">
        <ChatHistory
          conversations={conversations}
          selectedConversationId={conversationId}
          onTogglePin={handleTogglePin}
          basePath={basePath}
          onDeleteConversation={handleDeleteConversation}

        />
      </header>

      {/* Chat area */}
      <section className="flex min-h-0 flex-1 flex-col">

        {/* Messages (or the empty state when there are none) */}
        <ChatThread
          messages={messages}
          isReplying={isGenerating}
          onSelectPrompt={handleSelectPrompt}
        />

        {/* Composer */}
        <ChatComposer
          onSend={sendMessage}
          isTurnActive={isGenerating}
          error={error}
          onRetry={handleRetry}
        />

      </section>
    </main>
  );
}