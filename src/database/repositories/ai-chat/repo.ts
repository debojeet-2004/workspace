import { db } from "@/database/drizzle";
import {
  documents,
  kbChunks,
  projectChatMessages,
  projectChatMessageRoleEnum,
  projectChatSessions,
  projects,
} from "@/database/schema";
import {
  and,
  asc,
  cosineDistance,
  desc,
  eq,
  inArray,
  isNotNull,
  isNull,
  lte,
  or,
  sql,
} from "drizzle-orm";

export type ProjectChatMessageRole =
  (typeof projectChatMessageRoleEnum.enumValues)[number];

const CHAT_TURN_LOCK_DURATION_MS = 5 * 60 * 1000;

export const tryAcquireChatTurn = async (input: {
  sessionId: string;
  orgId: string;
  projectId: string;
  userId: string;
}) => {
  const now = new Date();
  const lockToken = crypto.randomUUID();
  const lockExpiresAt = new Date(now.getTime() + CHAT_TURN_LOCK_DURATION_MS);

  const [session] = await db
    .update(projectChatSessions)
    .set({
      activeTurnId: lockToken,
      turnLockExpiresAt: lockExpiresAt,
    })
    .where(
      and(
        eq(projectChatSessions.id, input.sessionId),
        eq(projectChatSessions.orgId, input.orgId),
        eq(projectChatSessions.projectId, input.projectId),
        eq(projectChatSessions.userId, input.userId),
        inArray(
          projectChatSessions.projectId,
          db
            .select({ id: projects.id })
            .from(projects)
            .where(
              and(
                eq(projects.id, input.projectId),
                eq(projects.orgId, input.orgId),
                isNull(projects.deletedAt),
              ),
            ),
        ),
        or(
          isNull(projectChatSessions.activeTurnId),
          lte(projectChatSessions.turnLockExpiresAt, now),
        ),
      ),
    )
    .returning({ activeTurnId: projectChatSessions.activeTurnId });

  return session?.activeTurnId;
};

export const releaseChatTurn = async (input: {
  sessionId: string;
  orgId: string;
  projectId: string;
  userId: string;
  lockToken: string;
}) => {
  const [session] = await db
    .update(projectChatSessions)
    .set({
      activeTurnId: null,
      turnLockExpiresAt: null,
    })
    .where(
      and(
        eq(projectChatSessions.id, input.sessionId),
        eq(projectChatSessions.orgId, input.orgId),
        eq(projectChatSessions.projectId, input.projectId),
        eq(projectChatSessions.userId, input.userId),
        eq(projectChatSessions.activeTurnId, input.lockToken),
      ),
    )
    .returning({ id: projectChatSessions.id });

  return !!session;
};

export const hasProjectDocuments = async (input: {
  orgId: string;
  projectId: string;
}) => {
  const [document] = await db
    .select({ id: documents.id })
    .from(documents)
    .where(
      and(
        eq(documents.orgId, input.orgId),
        eq(documents.projectId, input.projectId),
        isNull(documents.deletedAt),
      ),
    )
    .limit(1);

  return !!document;
};

export const hasEmbeddedProjectDocumentChunks = async (input: {
  orgId: string;
  projectId: string;
}) => {
  const [chunk] = await db
    .select({ id: kbChunks.id })
    .from(kbChunks)
    .innerJoin(documents, eq(documents.id, kbChunks.documentId))
    .where(
      and(
        eq(kbChunks.projectId, input.projectId),
        eq(kbChunks.sourceType, "document"),
        eq(documents.orgId, input.orgId),
        eq(documents.projectId, input.projectId),
        eq(documents.status, "processed"),
        isNull(documents.deletedAt),
        isNotNull(kbChunks.embedding),
      ),
    )
    .limit(1);

  return !!chunk;
};

export const searchProjectDocumentChunks = async (input: {
  orgId: string;
  projectId: string;
  embedding: number[];
  limit?: number;
}) => {
  const distance = cosineDistance(kbChunks.embedding, input.embedding);
  const similarity = sql<number>`1 - (${distance})`;

  return db
    .select({
      id: kbChunks.id,
      content: kbChunks.content,
      documentId: documents.id,
      fileName: documents.fileName,
      chunkIdx: kbChunks.chunkIdx,
      similarity,
    })
    .from(kbChunks)
    .innerJoin(documents, eq(documents.id, kbChunks.documentId))
    .where(
      and(
        eq(kbChunks.projectId, input.projectId),
        eq(kbChunks.sourceType, "document"),
        eq(documents.orgId, input.orgId),
        eq(documents.projectId, input.projectId),
        eq(documents.status, "processed"),
        isNull(documents.deletedAt),
        isNotNull(kbChunks.embedding),
      ),
    )
    .orderBy(distance)
    .limit(Math.min(Math.max(input.limit ?? 5, 1), 10));
};

export const createChatSession = async (input: {
  orgId: string;
  projectId: string;
  userId: string;
  title?: string | null;
}) => {
  const [session] = await db
    .insert(projectChatSessions)
    .values({
      orgId: input.orgId,
      projectId: input.projectId,
      userId: input.userId,
      title: input.title ?? null,
    })
    .returning();

  return session;
};

export const listUserProjectChatSessions = async (input: {
  orgId: string;
  projectId: string;
  userId: string;
  limit?: number;
  offset?: number;
}) => {
  const limit = Math.min(Math.max(input.limit ?? 50, 1), 100);
  const offset = Math.max(input.offset ?? 0, 0);

  const sessions = await db
    .select({
      id: projectChatSessions.id,
      // orgId: projectChatSessions.orgId,
      // projectId: projectChatSessions.projectId,
      userId: projectChatSessions.userId,
      title: projectChatSessions.title,
      pinned: projectChatSessions.pinned,
      // createdAt: projectChatSessions.createdAt,
      updatedAt: projectChatSessions.updatedAt,
    })
    .from(projectChatSessions)
    .innerJoin(
      projects,
      and(
        eq(projects.id, projectChatSessions.projectId),
        eq(projects.orgId, projectChatSessions.orgId),
      ),
    )
    .where(
      and(
        eq(projectChatSessions.orgId, input.orgId),
        eq(projectChatSessions.projectId, input.projectId),
        eq(projectChatSessions.userId, input.userId),
        isNull(projects.deletedAt),
      ),
    )
    .orderBy(desc(projectChatSessions.updatedAt), desc(projectChatSessions.id))
    .limit(limit)
    .offset(offset);

  return sessions;
};

export const getChatSessionById = async (input: {
  sessionId: string;
  orgId: string;
  projectId: string;
  userId: string;
}) => {
  const [session] = await db
    .select({
      id: projectChatSessions.id,
      // orgId: projectChatSessions.orgId,
      // projectId: projectChatSessions.projectId,
      // userId: projectChatSessions.userId,
      title: projectChatSessions.title,
      summarizedHistory: projectChatSessions.summarizedHistory,
      lastSummarizedMessageIndex:
        projectChatSessions.lastSummarizedMessageIndex,
      pinned: projectChatSessions.pinned,
      createdAt: projectChatSessions.createdAt,
      // updatedAt: projectChatSessions.updatedAt,
    })
    .from(projectChatSessions)
    .innerJoin(
      projects,
      and(
        eq(projects.id, projectChatSessions.projectId),
        eq(projects.orgId, projectChatSessions.orgId),
      ),
    )
    .where(
      and(
        eq(projectChatSessions.id, input.sessionId),
        eq(projectChatSessions.orgId, input.orgId),
        eq(projectChatSessions.projectId, input.projectId),
        eq(projectChatSessions.userId, input.userId),
        isNull(projects.deletedAt),
      ),
    )
    .limit(1);

  return session;
};

export const saveChatSummary = async (input: {
  sessionId: string;
  orgId: string;
  projectId: string;
  userId: string;
  summarizedHistory: string;
  lastSummarizedMessageIndex: number;
}) => {
  const [session] = await db
    .update(projectChatSessions)
    .set({
      summarizedHistory: input.summarizedHistory,
      lastSummarizedMessageIndex: input.lastSummarizedMessageIndex,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(projectChatSessions.id, input.sessionId),
        eq(projectChatSessions.orgId, input.orgId),
        eq(projectChatSessions.projectId, input.projectId),
        eq(projectChatSessions.userId, input.userId),
        inArray(
          projectChatSessions.projectId,
          db
            .select({ id: projects.id })
            .from(projects)
            .where(
              and(
                eq(projects.id, input.projectId),
                eq(projects.orgId, input.orgId),
                isNull(projects.deletedAt),
              ),
            ),
        ),
      ),
    )
    .returning({
      id: projectChatSessions.id,
      summarizedHistory: projectChatSessions.summarizedHistory,
      lastSummarizedMessageIndex:
        projectChatSessions.lastSummarizedMessageIndex,
    });

  return session;
};

export const addChatMessage = async (input: {
  sessionId: string;
  orgId: string;
  projectId: string;
  userId: string;
  role: ProjectChatMessageRole;
  content: string;
  messageIndex: number;
}) => {
  return db.transaction(async (tx) => {
    const [session] = await tx
      .select({
        id: projectChatSessions.id,
        title: projectChatSessions.title,
      })
      .from(projectChatSessions)
      .innerJoin(
        projects,
        and(
          eq(projects.id, projectChatSessions.projectId),
          eq(projects.orgId, projectChatSessions.orgId),
        ),
      )
      .where(
        and(
          eq(projectChatSessions.id, input.sessionId),
          eq(projectChatSessions.orgId, input.orgId),
          eq(projectChatSessions.projectId, input.projectId),
          eq(projectChatSessions.userId, input.userId),
          isNull(projects.deletedAt),
        ),
      )
      .limit(1);

    if (!session) return undefined;

    const [message] = await tx
      .insert(projectChatMessages)
      .values({
        sessionId: input.sessionId,
        role: input.role,
        content: input.content,
        messageIndex: input.messageIndex,
      })
      .returning();

    const title =
      input.role === "user" && !session.title
        ? input.content.trim().replace(/\s+/g, " ").slice(0, 80)
        : undefined;

    await tx
      .update(projectChatSessions)
      .set({
        updatedAt: new Date(),
        ...(title && { title }),
      })
      .where(eq(projectChatSessions.id, input.sessionId));

    return message;
  });
};

export const listChatMessages = async (input: {
  sessionId: string;
  orgId: string;
  projectId: string;
  userId: string;
}) => {
  const messages = await db
    .select({
      id: projectChatMessages.id,
      sessionId: projectChatMessages.sessionId,
      role: projectChatMessages.role,
      content: projectChatMessages.content,
      messageIndex: projectChatMessages.messageIndex,
      createdAt: projectChatMessages.createdAt,
    })
    .from(projectChatMessages)
    .innerJoin(
      projectChatSessions,
      eq(projectChatSessions.id, projectChatMessages.sessionId),
    )
    .innerJoin(
      projects,
      and(
        eq(projects.id, projectChatSessions.projectId),
        eq(projects.orgId, projectChatSessions.orgId),
      ),
    )
    .where(
      and(
        eq(projectChatSessions.id, input.sessionId),
        eq(projectChatSessions.orgId, input.orgId),
        eq(projectChatSessions.projectId, input.projectId),
        eq(projectChatSessions.userId, input.userId),
        isNull(projects.deletedAt),
      ),
    )
    .orderBy(asc(projectChatMessages.messageIndex));

  return messages;
};

export const deleteChatSession = async (input: {
  orgId: string;
  projectId: string;
  sessionId: string;
  userId: string;
}) => {
  const [res] = await db
    .delete(projectChatSessions)
    .where(
      and(
        eq(projectChatSessions.id, input.sessionId),
        eq(projectChatSessions.orgId, input.orgId),
        eq(projectChatSessions.projectId, input.projectId),
        eq(projectChatSessions.userId, input.userId),
      ),
    )
    .returning({ id: projectChatSessions.id });

  return res;
};

export const toggleChatSessionPin = async (input: {
  orgId: string;
  projectId: string;
  sessionId: string;
  userId: string;
}) => {
  const [updated] = await db
    .update(projectChatSessions)
    .set({
      pinned: sql`NOT ${projectChatSessions.pinned}`,
    })
    .where(
      and(
        eq(projectChatSessions.id, input.sessionId),
        eq(projectChatSessions.orgId, input.orgId),
        eq(projectChatSessions.projectId, input.projectId),
        eq(projectChatSessions.userId, input.userId),
      ),
    )
    .returning({
      id: projectChatSessions.id,
      pinned: projectChatSessions.pinned,
    });

  return updated;
};
