import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { DEFAULT_PROJECT_DESCRIPTION } from "@/database/schema";
import { getSession } from "@/lib/session";
import {
  getConversationMessages,
  getConversations,
  getProjectDescription,
} from "../action";
import ChatLayout from "../components/chat-layout";
import { ChatConversation } from "../components/conversations/chat-history-item";
import type { ChatMessage } from "../components/thread/chat-mssg-items";

function ChatAssistantSkeleton() {
  return (
    <div className="flex h-[calc(100dvh-4rem)] flex-col gap-4 py-3">
      <Skeleton className="h-9 w-36 rounded-xl" />
      <Skeleton className="flex-1 w-full rounded-2xl" />
      <Skeleton className="h-24 w-full rounded-2xl" />
    </div>
  );
}

async function ChatAssistantContent({
  params,
}: {
  params: Promise<{
    projectId: string;
    conversationId?: string[];
  }>;
}) {
  const [{ projectId, conversationId: segments }, session] = await Promise.all([
    params,
    getSession(),
  ]);
  if (segments && segments.length > 1) notFound(); // /chat-assistant/a/b is invalid
  const conversationId = segments?.[0] ?? null;

  const orgId = session?.session?.activeOrganizationId;
  if (!orgId) redirect("/");

  // Load history, active conversation messages, and project description in parallel.
  const [conversationsResult, messagesResult, res] = await Promise.all([
    getConversations({ orgId, projectId }),
    conversationId
      ? getConversationMessages({ orgId, projectId, conversationId })
      : Promise.resolve(null),
    getProjectDescription({ orgId, projectId }),
  ]);

  // The URL has a chat id that can't be loaded (wrong, deleted, or not yours)
  if (messagesResult && !messagesResult.success) notFound();

  const initialConversations: ChatConversation[] = conversationsResult.success
    ? conversationsResult.data.map((c) => ({
        id: c.id,
        title: c.title ?? "New chat",
        updatedAt: c.updatedAt.toISOString(),
        pinned: c.pinned,
      }))
    : [];

  const initialMessages: ChatMessage[] = messagesResult?.success
    ? messagesResult.data.Chats
    : [];

  if (!res.success) {
    console.error(
      "[ChatAssistantPage] Failed to fetch project description:",
      res.errormessage,
    );
  }
  const description = res.success
    ? res.data.description || DEFAULT_PROJECT_DESCRIPTION
    : DEFAULT_PROJECT_DESCRIPTION;

  return (
    <ChatLayout
      key={conversationId ?? "new"} // resets all client state when the URL changes
      orgId={orgId}
      projectId={projectId}
      initialProjectDescription={description}
      initialConversations={initialConversations}
      initialMessages={initialMessages}
      conversationId={conversationId}
    />
  );
}

export default function ChatAssistantPage({
  params,
}: {
  params: Promise<{
    projectId: string;
    conversationId?: string[];
  }>;
}) {
  return (
    <Suspense fallback={<ChatAssistantSkeleton />}>
      <ChatAssistantContent params={params} />
    </Suspense>
  );
}
