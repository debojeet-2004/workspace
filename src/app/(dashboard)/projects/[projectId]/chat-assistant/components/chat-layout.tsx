"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ChatHistory from "./conversations/chat-history";
import ChatComposer from "./chat-composer";
import { ChatThread } from "./thread/chat-thread";
import type { ChatMessage } from "./thread/chat-mssg-items";
import { ChatConversation } from "./conversations/chat-history-item";
import {
  deleteConversation,
  sendMessage,
  togglePinConversation,
} from "../action";
import { toast } from "@/components/ui/toast";
// TODO: uncomment once the sendMessage server action is built in ../action
// import { sendMessage as sendMessageAction } from "../action";

interface ChatLayoutProps {
  orgId: string;
  projectId: string;
  conversationId: string | null; // comes from the URL (null = new chat)
  initialConversations: ChatConversation[];
  initialMessages: ChatMessage[]; // loaded on the server for the URL's conversation
  initialProjectDescription: string;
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
  initialProjectDescription,
}: ChatLayoutProps) {
  const router = useRouter();
  const basePath = `/projects/${projectId}/chat-assistant`;

  const [conversations, setConversations] =
    useState<ChatConversation[]>(initialConversations);

  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);

  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastMessage, setLastMessage] = useState("");
  const [createdConversationId, setCreatedConversationId] = useState<
    string | null
  >(null);

  const [projectDescription] = useState(initialProjectDescription);

  function setPinned(id: string, pinned: boolean) {
    setConversations((current) =>
      current.map((c) => (c.id === id ? { ...c, pinned } : c)),
    );
  }

  async function handleTogglePin(id: string) {
    const wasPinned = conversations.find((c) => c.id === id)?.pinned ?? false;

    setPinned(id, !wasPinned); // optimistic

    const result = await togglePinConversation({
      orgId,
      projectId,
      conversationId: id,
    });

    if (!result.success) {
      setPinned(id, wasPinned); // roll back
      toast.add({
        type: "error",
        description: result.errormessage,
      });
      return;
    }

    setPinned(id, result.data.pinned); // trust the server's value
    toast.add({
      type: "success",
      title: result.data.pinned
        ? "Conversation pinned"
        : "Conversation unpinned",
      description: result.data.pinned
        ? "This conversation was added to your pinned list."
        : "This conversation was removed from your pinned list.",
    });
  }

  async function handleDeleteConversation(id: string) {
    const removed = conversations.find((c) => c.id === id);
    setConversations((current) => current.filter((c) => c.id !== id));

    const result = await deleteConversation({
      orgId,
      projectId,
      sessionId: id,
    });

    if (!result.success) {
      if (removed) setConversations((current) => [removed, ...current]);
      toast.add({
        type: "error",
        description: result.errormessage,
      });
      return;
    }

    if (id === conversationId) router.push(basePath);
  }

  async function handleSendMessage(message: string, { isRetry = false } = {}) {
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
      const result = await sendMessage({
        orgId,
        projectId,
        conversationId: conversationId ?? createdConversationId,
        message,
        projectDescription,
      });

      if (!result.success) {
        // The action returns the id when it created a session but the send failed
        if (
          "conversationId" in result &&
          typeof result.conversationId === "string"
        ) {
          setCreatedConversationId(result.conversationId);
        }
        throw new Error(result.errormessage);
      }

      setMessages((current) => [...current, result.data.assistantMessage]);

      // New chat: add it to the local history and update the URL.
      if (!conversationId) {
        const newConversation: ChatConversation = {
          id: result.data.conversationId,
          title: result.data.title ?? "New chat",
          updatedAt: new Date(),
          pinned: false,
        };

        setConversations((current) => [
          newConversation,
          ...current.filter((c) => c.id !== newConversation.id),
        ]);

        router.replace(`${basePath}/${result.data.conversationId}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send message.");
      throw err; // lets the composer keep the typed text
    } finally {
      setIsGenerating(false);
    }
  }

  function handleRetry() {
    if (!lastMessage) return;
    // Error is already shown through state, so swallow the rethrow here
    handleSendMessage(lastMessage, { isRetry: true }).catch(() => {});
  }

  function handleSelectPrompt(prompt: string) {
    if (isGenerating) return;
    handleSendMessage(prompt).catch(() => {});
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
          onSend={handleSendMessage}
          isTurnActive={isGenerating}
          error={error}
          onRetry={handleRetry}
        />
      </section>
    </main>
  );
}
