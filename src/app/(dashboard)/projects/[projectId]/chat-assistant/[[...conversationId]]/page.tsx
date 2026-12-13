import { notFound, redirect } from "next/navigation";
import ChatLayout from "../components/chat-layout";
import { getSession } from "@/lib/session";
import {
  getConversationMessages,
  getConversations,
  getProjectDescription,
} from "../action";
import { ChatConversation } from "../components/conversations/chat-history-item";
import type { ChatMessage } from "../components/thread/chat-mssg-items";
import { DEFAULT_PROJECT_DESCRIPTION } from "@/database/schema";

export const instant = false;

export default async function ChatAssistantPage({
  params,
}: {
  params: Promise<{
    projectId: string;
    conversationId?: string[];
  }>;
}) {
  const { projectId, conversationId: segments } = await params;
  if (segments && segments.length > 1) notFound(); // /chat-assistant/a/b is invalid
  const conversationId = segments?.[0] ?? null;

  const session = await getSession();

  const orgId = session?.session?.activeOrganizationId;
  if (!orgId) redirect("/");

  // Load the history list and (if the URL has a chat id) that chat's messages together
  const [conversationsResult, messagesResult] = await Promise.all([
    getConversations({ orgId, projectId }),
    conversationId
      ? getConversationMessages({ orgId, projectId, conversationId })
      : null,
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


  const res = await getProjectDescription({
    orgId,
    projectId,
  });
  if (!res.success) {
    console.error(
      "[ChatAssistantPage] Failed to fetch project description:",
      res.errormessage,
    );

    notFound();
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
