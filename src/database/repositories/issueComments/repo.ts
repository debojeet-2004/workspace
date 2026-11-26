import { db } from "@/database/drizzle";
import {
  issueAssignees,
  issueComments,
  issues,
  projects,
  users,
} from "@/database/schema";
import { and, eq, isNull, desc } from "drizzle-orm";

export const getIssueComments = async (issueId: string) => {
  const comments = await db
    .select({
      id: issueComments.id,
      content: issueComments.content,
      createdAt: issueComments.createdAt,
      userId: issueComments.userId,
      userName: users.name,
      userImage: users.image,
    })
    .from(issueComments)
    .innerJoin(users, eq(users.id, issueComments.userId))
    .where(eq(issueComments.issueId, issueId))
    .orderBy(desc(issueComments.createdAt));

  return comments;
};

export const createIssueComment = async (
  issueId: string,
  userId: string,
  content: string,
) => {
  const [comment] = await db
    .insert(issueComments)
    .values({ issueId, userId, content })
    .returning();

  return comment;
};

export const deleteIssueComment = async (
  issueId: string,
  commentId: string,
) => {
  const [comment] = await db
    .delete(issueComments)
    .where(
      and(eq(issueComments.issueId, issueId), eq(issueComments.id, commentId)),
    )
    .returning({ id: issueComments.id });

  return comment;
};

// Only the comment owner can update (checked by userId in .where())
export const updateIssueComment = async (
  commentId: string,
  userId: string,
  content: string,
) => {
  const [comment] = await db
    .update(issueComments)
    .set({ content })
    .where(
      and(
        eq(issueComments.id, commentId),
        eq(issueComments.userId, userId), // only owner can edit
      ),
    )
    .returning({ id: issueComments.id, content: issueComments.content });
  return comment;
};
