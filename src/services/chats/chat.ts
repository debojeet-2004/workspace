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
import { classifyMessage, ClassifyMessageOutput } from "./decision";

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
  projectDescription: z.string(),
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

/**
 * Orchestrates the complete AI chat message lifecycle.
 *
 * @param input - Chat request details.
 * @param input.orgId - Organization ID.
 * @param input.projectId - Project ID.
 * @param input.sessionId - Chat session ID.
 * @param input.content - User's message.
 *
 * @returns A success response containing the saved user message and AI reply,
 * or a failure response if any operation fails.
 *
 * @description
 * Execution flow:
 * 1. Validates the input and authorizes the user.
 * 2. Verifies the chat session and acquires a turn lock.
 * 3. Loads conversation history and saves the user's message.
 * 4. Classifies the message using Gemini Decision 1.
 * 5. Runs RAG only for sufficiently confident project-related messages.
 * 6. Updates the conversation summary.
 * 7. Sends conversation history and available documentation context to the main LLM.
 * 8. Saves the assistant's response.
 * 9. Releases the chat lock in all cases.
 */
export const sendMessageService = async (input: {
  orgId: string;
  projectId: string;
  sessionId: string;
  content: string;
  projectDescription: string;
}) => {
  try {
    // STEP 1: Validate the incoming request
    const parsed = sendMessageInputSchema.safeParse(input);

    if (!parsed.success) {
      return failure(
        parsed.error.issues[0]?.message ?? "Invalid chat message.",
      );
    }

    // STEP 2: Authorize the user
    const access = await authorize("chat.access", parsed.data);

    if (!access.success) {
      return failure(access.errormessage);
    }

    // STEP 3: Build the scope for all subsequent operations
    const scope = {
      orgId: parsed.data.orgId,
      projectId: parsed.data.projectId,
      sessionId: parsed.data.sessionId,
      userId: access.data.userId,
    };

    // STEP 4: Verify that the chat session exists
    const session = await getChatSessionById(scope);

    if (!session) {
      return failure("Chat session not found.");
    }

    // STEP 5: Acquire a lock to prevent concurrent chat replies
    const lockToken = await tryAcquireChatTurn(scope);

    if (!lockToken) {
      return failure("A reply is already in progress for this chat.");
    }

    try {
      // STEP 6: Load existing conversation history
      let context = await getChatContext(scope);

      if (!context) {
        return failure("Chat session not found.");
      }

      // STEP 7: Save the user's message before processing
      const userMessageIndex =
        (context.messages.at(-1)?.messageIndex ?? -1) + 1;

      const userMessage = await addChatMessage({
        ...scope,
        role: "user",
        content: parsed.data.content,
        messageIndex: userMessageIndex,
      });

      if (!userMessage) {
        return failure("Chat session not found.");
      }

      context = {
        ...context,
        messages: [...context.messages, userMessage],
      };

      // STEP 8: Classify the user's message
      // Gemini Decision 1 chooses CASUAL or PROJECT_RELATED
      let classification: ClassifyMessageOutput;

      try {
        classification = await classifyMessage({
          message: parsed.data.content,
          projectDescription: parsed.data.projectDescription,
        });
      } catch (error) {
        console.error(
          "[sendMessageService] message classification failed:",
          error,
        );

        return failure(
          "Couldn't classify your message. Your message was saved, please try again.",
        );
      }

      console.log("CLASSIFICATION :", classification);

      //  STEP 8A: Handle out-of-scope messages without calling an LLM
      const OUT_OF_SCOPE_REPLY =
        "I'm designed to help with this workspace and its projects. I can't answer questions outside that scope.";

      if (classification.intent === "OUT_OF_SCOPE") {
        const assistantMessage = await saveAssistantReply(
          scope,
          OUT_OF_SCOPE_REPLY,
          userMessageIndex + 1,
        );

        if (!assistantMessage) {
          return failure("Failed to save assistant response.");
        }

        return success({
          userMessage,
          assistantMessage,
        });
      }

      // STEP 9: Decide whether documentation-based RAG is required
      const shouldRunRag =
        classification.intent === "PROJECT_RELATED" &&
        classification.probabilities.PROJECT_RELATED >= 0.75;

      // These values are passed to the main LLM
      let documentationContext: string | undefined;
      let documentationNote: string | undefined;

      // STEP 10: Run RAG only for sufficiently confident project-related messages
      if (shouldRunRag) {
        try {
          const documentContext = await getProjectDocumentContext(
            scope,
            parsed.data.content,
          );

          if (documentContext.status === "ready") {
            // Relevant documentation was successfully retrieved
            documentationContext = documentContext.context;

            // Handle an empty context if the helper returns one
            if (!documentationContext?.trim()) {
              documentationContext = undefined;
              documentationNote =
                "No relevant project documentation was found for this question.";
            }
          } else {
            // Documents are unavailable, processing, or no usable context exists
            documentationNote = documentContext.reply;
          }
        } catch (error) {
          console.error("[sendMessageService] document search failed:", error);

          return failure(
            "Couldn't search the project documentation. Your message was saved, please try again.",
          );
        }
      } else if (classification.intent === "PROJECT_RELATED") {
        // Project-related classification was not confident enough for RAG
        documentationNote =
          "The message was classified as project-related, but the classification confidence was below the RAG threshold. Answer without retrieved documentation.";
      }

      // STEP 11: Update the conversation summary
      // A summary failure must not prevent the AI from answering
      try {
        context = await updateChatSummary(scope, context);
      } catch (error) {
        console.error("[sendMessageService] summary update failed:", error);
      }

      // STEP 12: Build the conversation prompt and call the main LLM
      let answer: string;

      try {
        const chatPrompt = getChatMessagesForContext(context);

        answer = await generateChatResponse({
          ...chatPrompt,
          documentationContext,
          documentationNote,
        });
      } catch (error) {
        console.error("[sendMessageService] AI response failed:", error);

        return failure(
          "The AI couldn't answer right now. Your message was saved, please try again.",
        );
      }

      // STEP 13: Validate the AI response
      if (!answer?.trim()) {
        return failure(
          "The AI did not return an answer. Your message was saved, please try again.",
        );
      }

      // STEP 14: Save the assistant's response
      const assistantMessage = await saveAssistantReply(
        scope,
        answer,
        userMessageIndex + 1,
      );

      if (!assistantMessage) {
        return failure("Chat session not found.");
      }

      return success({
        userMessage,
        assistantMessage,
      });
    } finally {
      // STEP 15: Always release the lock
      await releaseChatTurn({
        ...scope,
        lockToken,
      });
    }
  } catch (error) {
    // Handle unexpected errors
    return handleActionError(
      "sendChatMessage",
      error,
      "Unable to send your message. Please try again.",
    );
  }
};
