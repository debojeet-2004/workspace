import { notFound, redirect } from "next/navigation";
import ChatLayout from "../components/chat-layout";
import { getSession } from "@/lib/session";
import { getConversations } from "../action";
import { ChatConversation } from "../components/conversations/chat-history-item";
import type { ChatMessage } from "../components/thread/chat-mssg-items";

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

  const result = await getConversations({
    orgId,
    projectId,
  });

  const initialConversations: ChatConversation[] = result.success
    ? result.data.map((c) => ({
        id: c.id,
        title: c.title ?? "New chat",
        updatedAt: c.updatedAt.toISOString(),
        pinned: false,
      }))
    : [];

  // TODO: once getConversationMessages is built, load this chat's messages:
  // const messagesResult = conversationId
  //   ? await getConversationMessages({ orgId, projectId, conversationId })
  //   : null;
  // if (conversationId && !messagesResult?.success) notFound(); // wrong or foreign id
  // const initialMessages: ChatMessage[] = messagesResult?.success ? messagesResult.data : [];
  const initialMessages: ChatMessage[] = [];

  return (
    <ChatLayout
      key={conversationId ?? "new"} // resets all client state when the URL changes
      orgId={orgId}
      projectId={projectId}
      initialConversations={initialConversations}
      initialMessages={initialMessages}
      conversationId={conversationId}
    />
  );
}