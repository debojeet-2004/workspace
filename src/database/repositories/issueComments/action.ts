import { db } from "@/database/drizzle";
import { issueAssignees, issueComments, issues, projects } from "@/database/schema";
import { and, eq, isNull, desc } from "drizzle-orm";


export const getIssueComments = async (issueId: string) => {
  return await db
    .select()
    .from(issueComments)
    .where(eq(issueComments.issueId, issueId))
    .orderBy(desc(issueComments.createdAt));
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