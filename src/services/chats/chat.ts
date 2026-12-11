import { z } from "zod";

import {
  addChatMessage,
  createChatSession,
  deleteChatSession,
  getChatSessionById,
  listChatMessages,
  listUserProjectChatSessions,
  releaseChatTurn,
  toggleChatSessionPin,
  tryAcquireChatTurn,
} from "@/database/repositories/ai-chat/repo";
import { authorize } from "../authorization";
import { failure, handleActionError, success } from "../utility";
import {
  generateChatResponse,
  getChatContext,
  getChatMessagesForContext,
  getProjectDocumentContext,
  saveAssistantReply,
  updateChatSummary,
} from "./helper";

const projectInputSchema = z.object({
  orgId: z.uuid(),
  projectId: z.uuid(),
});

const startChatInputSchema = projectInputSchema.extend({
  title: z.string().trim().min(1).max(120).optional(),
});

const listChatsInputSchema = projectInputSchema.extend({
  limit: z.number().int().min(1).max(100).optional(),
  offset: z.number().int().min(0).optional(),
});

const chatHistoryInputSchema = projectInputSchema.extend({
  sessionId: z.uuid(),
});

const sendMessageInputSchema = chatHistoryInputSchema.extend({
  content: z.string().trim().min(1).max(10000),
});

const deleteConversationInputSchema = projectInputSchema.extend({
  sessionId: z.uuid(),
});

const togglePinInputSchema = projectInputSchema.extend({
  sessionId: z.uuid(),
});

export const togglePinConversationService = async (input: {
  orgId: string;
  projectId: string;
  sessionId: string;
}) => {
  try {
    const parsed = togglePinInputSchema.safeParse(input);
    if (!parsed.success) {
      return failure(parsed.error.issues[0]?.message ?? "Invalid chat data.");
    }

    const access = await authorize("chat.access", parsed.data);
    if (!access.success) return failure(access.errormessage);

    const updated = await toggleChatSessionPin({
      ...parsed.data,
      userId: access.data.userId,
    });
    if (!updated) return failure("Conversation not found.");

    return success(updated); // { id, pinned }
  } catch (error) {
    return handleActionError(
      "togglePinConversation",
      error,
      "Unable to update the conversation. Please try again.",
    );
  }
};

export const createConversationService = async (input: {
  orgId: string;
  projectId: string;
  title?: string;
}) => {
  try {
    const parsed = startChatInputSchema.safeParse(input);
    if (!parsed.success) {
      return failure(parsed.error.issues[0]?.message ?? "Invalid chat data.");
    }

    const access = await authorize("chat.access", parsed.data);
    if (!access.success) return failure(access.errormessage);

    const session = await createChatSession({
      ...parsed.data,
      userId: access.data.userId,
    });
    if (!session) return failure("Unable to start a project chat.");

    return success(session);
  } catch (error) {
    return handleActionError(
      "startProjectChat",
      error,
      "Unable to start a project chat. Please try again.",
    );
  }
};

// this is for fetching the conversations sessions 
export const listConversationService = async (input: {
  orgId: string;
  projectId: string;
  limit?: number;
  offset?: number;
}) => {
  try {
    const parsed = listChatsInputSchema.safeParse(input);
    if (!parsed.success) {
      return failure(parsed.error.issues[0]?.message ?? "Invalid chat list.");
    }

    const access = await authorize("chat.access", parsed.data);
    if (!access.success) return failure(access.errormessage);

    const sessions = await listUserProjectChatSessions({
      ...parsed.data,
      userId: access.data.userId,
    });

    return success(sessions);
  } catch (error) {
    return handleActionError(
      "listProjectChats",
      error,
      "Unable to load project chats. Please try again.",
    );
  }
};


export const deleteConversationService = async (input: {
  orgId: string;
  projectId: string;
  sessionId: string;
}) => {
  try {
    const parsed = deleteConversationInputSchema.safeParse(input);
    if (!parsed.success) {
      return failure(parsed.error.issues[0]?.message ?? "Invalid chat data.");
    }

    const access = await authorize("chat.access", parsed.data);
    if (!access.success) return failure(access.errormessage);

    const deleted = await deleteChatSession({
      ...parsed.data,
      userId: access.data.userId,
    });
    if (!deleted) return failure("Conversation not found.");

    // projectChatMessages has onDelete: "cascade", so its messages go with it
    return success(deleted);
  } catch (error) {
    return handleActionError(
      "deleteConversation",
      error,
      "Unable to delete the conversation. Please try again.",
    );
  }
};


export const getChatHistoryService = async (input: {
  orgId: string;
  projectId: string;
  sessionId: string;
}) => {
  try {
    const parsed = chatHistoryInputSchema.safeParse(input);
    if (!parsed.success) {
      return failure(
        parsed.error.issues[0]?.message ?? "Invalid chat session.",
      );
    }

    const access = await authorize("chat.access", parsed.data);
    if (!access.success) return failure(access.errormessage);

    const session = await getChatSessionById({
      ...parsed.data,
      userId: access.data.userId,
    });
    if (!session) return failure("Chat session not found.");

    const messages = await listChatMessages({
      ...parsed.data,
      userId: access.data.userId,
    });

    return success({ Chats: messages }, { session });
  } catch (error) {
    return handleActionError(
      "getProjectChatHistory",
      error,
      "Unable to load chat history. Please try again.",
    );
  }
};

// Replace the existing sendMessageService in chat.ts with this. Imports stay the same.
//
// This is the main orchestrator for one chat turn:
//   validate -> authorize -> lock -> save user message -> find docs
//   -> (summarize) -> ask the AI -> save the reply -> unlock

export const sendMessageService = async (input: {
  orgId: string;
  projectId: string;
  sessionId: string;
  content: string;
}) => {
  try {
    // Step 1: Validate the input (shape, message length, ids)
    const parsed = sendMessageInputSchema.safeParse(input);
    if (!parsed.success) {
      return failure(
        parsed.error.issues[0]?.message ?? "Invalid chat message.",
      );
    }

    // Step 2: Check the user is allowed to use chat in this project
    const access = await authorize("chat.access", parsed.data);
    if (!access.success) return failure(access.errormessage);

    // Step 3: Build the scope that every later call uses
    const scope = {
      orgId: parsed.data.orgId,
      projectId: parsed.data.projectId,
      sessionId: parsed.data.sessionId,
      userId: access.data.userId,
    };

    // Step 4: Make sure the chat session exists and belongs to this user
    const session = await getChatSessionById(scope);
    if (!session) return failure("Chat session not found.");

    // Step 5: Take the lock, so only one reply runs at a time per chat
    const lockToken = await tryAcquireChatTurn(scope);
    if (!lockToken) {
      return failure("A reply is already in progress for this chat.");
    }

    try {
      // Step 6: Load the session and its existing messages
      let context = await getChatContext(scope);
      if (!context) return failure("Chat session not found.");

      // Step 7: Save the user's message first, so it is never lost if a later step fails
      const userMessageIndex = (context.messages.at(-1)?.messageIndex ?? -1) + 1;
      const userMessage = await addChatMessage({
        ...scope,
        role: "user",
        content: parsed.data.content,
        messageIndex: userMessageIndex,
      });
      if (!userMessage) return failure("Chat session not found.");

      context = {
        ...context,
        messages: [...context.messages, userMessage],
      };

      // Step 8: Search the project docs for content relevant to the question
      // (calls the embedding model, so it gets its own error handling)
      let documentContext: Awaited<ReturnType<typeof getProjectDocumentContext>>;
      try {
        documentContext = await getProjectDocumentContext(
          scope,
          parsed.data.content,
        );
      } catch (error) {
        console.error("[sendMessageService] document search failed:", error);
        return failure(
          "Couldn't search the project documentation. Your message was saved, please try again.",
        );
      }

      // Helper for the last step: save the assistant message and return both messages
      const saveReply = async (content: string) => {
        const assistantMessage = await saveAssistantReply(
          scope,
          content,
          userMessageIndex + 1,
        );
        if (!assistantMessage) return failure("Chat session not found.");
        return success({ userMessage, assistantMessage });
      };

      // Step 9: If there are no docs, they are still processing, or nothing is relevant,
      // save a fixed reply and skip the AI
      if (documentContext.status !== "ready") {
        return saveReply(documentContext.reply);
      }

      // Step 10: Fold older messages into the summary to keep the prompt short.
      // A failed summary must not block the reply, so log it and use the old summary.
      try {
        context = await updateChatSummary(scope, context);
      } catch (error) {
        console.error("[sendMessageService] summary update failed:", error);
      }

      // Step 11: Ask the AI, using the summary, recent messages and the doc context
      let answer: string;
      try {
        const chatPrompt = getChatMessagesForContext(context);
        answer = await generateChatResponse({
          ...chatPrompt,
          documentationContext: documentContext.context,
        });
      } catch (error) {
        console.error("[sendMessageService] AI response failed:", error);
        return failure(
          "The AI couldn't answer right now. Your message was saved, please try again.",
        );
      }

      if (!answer) {
        return failure(
          "The AI did not return an answer. Your message was saved, please try again.",
        );
      }

      // Step 12: Save the AI's reply and return { userMessage, assistantMessage }
      return saveReply(answer);
    } finally {
      // Always release the lock, whether the turn succeeded or failed
      await releaseChatTurn({ ...scope, lockToken });
    }
  } catch (error) {
    // Only truly unexpected errors reach here (auth, database, lock, saving the reply)
    return handleActionError(
      "sendChatMessage",
      error,
      "Unable to send your message. Please try again.",
    );
  }
};
