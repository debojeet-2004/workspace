"use server";

import { revalidatePath } from "next/cache";
import {
  getChatHistoryService,
  listConversationService,
  createConversationService,
  sendMessageService,
  deleteConversationService,
  togglePinConversationService,
} from "@/services/chats/chat";
import { failure, success } from "@/services/utility";
import { getprojectDesc } from "@/database/repositories/projects/repo";
import { authorize } from "@/services/authorization";


const revalidateChatPage = () => {
  revalidatePath(
    "/projects/[projectId]/chat-assistant/[[...conversationId]]",
    "page",
  );
};

export const getConversations = async (input: {
  orgId: string;
  projectId: string;
  limit?: string;
  offset?: string;
}) => {
  const limit = input.limit === undefined ? 50 : Number(input.limit);
  const offset = input.offset === undefined ? 0 : Number(input.offset);

  if (
    !Number.isInteger(limit) ||
    !Number.isInteger(offset) ||
    limit <= 0 ||
    limit > 100 ||
    offset < 0
  )
    return failure("Invalid pagination parameters.");

  const conversations = await listConversationService({
    orgId: input.orgId,
    projectId: input.projectId,
    limit,
    offset,
  });

  if (!conversations) return failure("Failed to fetch conversations.");

  return conversations;
};

export const getConversationMessages = async (input: {
  orgId: string;
  projectId: string;
  conversationId: string;
}) => {
  const mssgs = await getChatHistoryService({
    orgId: input.orgId,
    projectId: input.projectId,
    sessionId: input.conversationId,
  });
  if (!mssgs.success) return failure(mssgs.errormessage);

  return mssgs;
};

export const deleteConversation = async (input: {
  orgId: string;
  projectId: string;
  sessionId: string;
}) => {
  const result = await deleteConversationService(input);
  if (!result.success) return failure(result.errormessage);

  // Refresh the history list
  revalidateChatPage();

  return result;
};

export const togglePinConversation = async (input: {
  orgId: string;
  projectId: string;
  conversationId: string;
}) => {
  const result = await togglePinConversationService({
    orgId: input.orgId,
    projectId: input.projectId,
    sessionId: input.conversationId,
  });
  if (!result.success) return failure(result.errormessage);

  // Refresh the history list
  revalidateChatPage();

  return result; // result.data = { id, pinned }
};

const MAX_MESSAGE_LENGTH = 10000;
const MAX_TITLE_LENGTH = 50;

// Not exported on purpose: a "use server" file can only export async server actions.
const getChatPath = (projectId: string) =>
  `/projects/${projectId}/chat-assistant`;

// Turn the first message into a short title: collapse whitespace, cut at 50 chars
const buildTitle = (message: string) => {
  const clean = message.replace(/\s+/g, " ").trim();
  if (!clean) return "New chat";

  return clean.length > MAX_TITLE_LENGTH
    ? `${clean.slice(0, MAX_TITLE_LENGTH).trimEnd()}…`
    : clean;
};

// Helper: only used when the user sends the first message of a new chat.
const startConversationFromMessage = async (input: {
  orgId: string;
  projectId: string;
  message: string;
}) => {
  const created = await createConversationService({
    orgId: input.orgId,
    projectId: input.projectId,
    title: buildTitle(input.message),
  });
  if (!created.success) return failure(created.errormessage);

  // The new session must show up in the chat history
  revalidateChatPage();

  return created;
};

export const sendMessage = async (input: {
  orgId: string;
  projectId: string;
  conversationId?: string | null;
  message: string;
  projectDescription: string;
}) => {
  // Step 1: Validate the message before creating anything,
  // so a bad message never leaves an empty session behind
  const message = input.message.trim();
  if (!message) return failure("Message cannot be empty.");
  if (message.length > MAX_MESSAGE_LENGTH) {
    return failure(
      `Message is too long (max ${MAX_MESSAGE_LENGTH} characters).`,
    );
  }

  // Step 2: Use the existing session, or create one only when there is no id.
  // A wrong or foreign id is NOT replaced by a new session: sendMessageService
  // checks the session belongs to the user and fails safely.
  let sessionId = input.conversationId ?? undefined;
  let title: string | null = null;
  let isNewSession = false;

  if (!sessionId) {
    const started = await startConversationFromMessage({
      orgId: input.orgId,
      projectId: input.projectId,
      message,
    });
    if (!started.success) return failure(started.errormessage);

    sessionId = started.data.id;
    title = started.data.title ?? null;
    isNewSession = true;
  }

  // Step 3: Send the message (saves it, asks the AI, saves the reply)
  const sent = await sendMessageService({
    orgId: input.orgId,
    projectId: input.projectId,
    sessionId, //this is conversationID
    content: message,
    projectDescription: input.projectDescription,
  });
  if (!sent.success)
    return isNewSession
      ? { ...failure(sent.errormessage), conversationId: sessionId }
      : failure(sent.errormessage);

  // Step 4: Refresh the history so updatedAt and the list order are current
  revalidateChatPage();

  // Step 5: Return what the layout needs: the id (for the URL) and both messages
  return success({
    conversationId: sessionId,
    title,
    ...sent.data, // { userMessage, assistantMessage }
  });
};

export const getProjectDescription = async (input: {
  orgId: string;
  projectId: string;
}) => {
  const access = await authorize("project.read", {
    orgId: input.orgId,
    projectId: input.projectId,
  });
  if (!access.success) return failure(access.errormessage);

  const des = await getprojectDesc({
    orgId: input.orgId,
    userId: access.data.userId,
    projectId: input.projectId,
  });
  if (!des) return failure("Project description not found.");

  return success(des);
};
