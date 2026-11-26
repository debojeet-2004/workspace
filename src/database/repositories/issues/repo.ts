import { db } from "@/database/drizzle";
import {
  issueAssignees,
  issues,
  projectMembers,
  projects,
} from "@/database/schema";
import { and, desc, eq, inArray, isNull } from "drizzle-orm";

type IssueStatus = "todo" | "in_progress" | "review" | "completed";
type IssuePriority = "low" | "medium" | "high" | "urgent";

export const getIssues = async (
  orgId: string,
  projectId: string,
  offset?: number,
  limit?: number,
  status?: IssueStatus,
  priority?: IssuePriority,
) => {
  const rows = await db
    .select({
      id: issues.id,
      title: issues.title,
      type: issues.type,
      priority: issues.priority,
      status: issues.status,
      createdAt: issues.createdAt,
    })
    .from(issues)
    .innerJoin(
      projects,
      and(eq(projects.id, issues.projectId), isNull(projects.deletedAt)),
    )
    .where(
      and(
        eq(projects.orgId, orgId),
        eq(issues.projectId, projectId),
        status ? eq(issues.status, status) : undefined,
        priority ? eq(issues.priority, priority) : undefined,
      ),
    )
    .orderBy(desc(issues.createdAt), desc(issues.id));
  // .limit(limit ? limit : 20)
  // .offset(offset ? offset : 0);

  return { rows };
};

/** Single issue with all columns, plus its assignees. */
export const getIssueById = async (
  orgId: string,
  projectId: string,
  issueId: string,
) => {
  const [issue] = await db
    .select({
      id: issues.id,
      projectId: issues.projectId,
      title: issues.title,
      type: issues.type,
      status: issues.status,
      priority: issues.priority,
      deadline: issues.deadline,
      content: issues.content,
      reviewers: issues.reviewers,
      createdBy: issues.createdBy,
      updatedAt: issues.updatedAt,
      createdAt: issues.createdAt,
    })
    .from(issues)
    .innerJoin(
      projects,
      and(eq(projects.id, issues.projectId), isNull(projects.deletedAt)),
    )
    .where(
      and(
        eq(projects.orgId, orgId),
        eq(issues.projectId, projectId),
        eq(issues.id, issueId),
      ),
    )
    .limit(1);

  if (!issue) return undefined;

  // Fetch assignees for this issue (who is assigned to it).
  const assignees = await db
    .select({
      userId: issueAssignees.userId,
      assignedAt: issueAssignees.assignedAt,
    })
    .from(issueAssignees)
    .where(eq(issueAssignees.issueId, issueId));

  return { ...issue, assignees };
};

/** Single issue with all columns, plus its assignees. */
export const getIssueidById = async (
  orgId: string,
  projectId: string,
  issueId: string,
) => {
  const [issue] = await db
    .select({ id: issues.id })
    .from(issues)
    .innerJoin(
      projects,
      and(eq(projects.id, issues.projectId), isNull(projects.deletedAt)),
    )
    .where(
      and(
        eq(projects.orgId, orgId),
        eq(issues.projectId, projectId),
        eq(issues.id, issueId),
      ),
    )
    .limit(1);

  if (!issue) return undefined;

  return issue;
};

// For fetching an issue

// For creating an issue
export type CreateIssueInput = Pick<
  typeof issues.$inferInsert,
  | "title"
  | "content"
  | "type"
  | "status"
  | "priority"
  | "deadline"
  | "reviewers"
>;

export const createIssue = async (
  userId: string,
  projectId: string,
  data: CreateIssueInput,
) => {
  const [issue] = await db
    .insert(issues)
    .values({
      title: data.title,
      ...(data.content !== undefined && { content: data.content }),
      ...(data.type !== undefined && { type: data.type }),
      ...(data.status !== undefined && { status: data.status }),
      ...(data.priority !== undefined && { priority: data.priority }),
      ...(data.deadline !== undefined && { deadline: data.deadline }),
      ...(data.reviewers !== undefined && { reviewers: data.reviewers }),
      projectId,
      createdBy: userId,
    })
    .returning();

  return issue;
};

export type UpdateIssueInput = Partial<
  Pick<
    typeof issues.$inferSelect,
    | "title"
    | "type"
    | "status"
    | "priority"
    | "deadline"
    | "content"
    | "reviewers"
  >
>;

export const updateIssue = async (
  orgId: string,
  projectId: string,
  issueId: string,
  data: UpdateIssueInput,
) => {
  const [issue] = await db
    .update(issues)
    .set({
      ...(data.title !== undefined && { title: data.title }),
      ...(data.type !== undefined && { type: data.type }),
      ...(data.status !== undefined && { status: data.status }),
      ...(data.priority !== undefined && { priority: data.priority }),
      ...(data.deadline !== undefined && { deadline: data.deadline }),
      ...(data.content !== undefined && { content: data.content }),
      ...(data.reviewers !== undefined && { reviewers: data.reviewers }),
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(issues.id, issueId),
        eq(issues.projectId, projectId),
        inArray(
          issues.projectId,
          db
            .select({ id: projects.id })
            .from(projects)
            .where(
              and(
                eq(projects.id, projectId),
                eq(projects.orgId, orgId),
                isNull(projects.deletedAt),
              ),
            ),
        ),
      ),
    )
    .returning();

  return issue;
};

/** Hard delete (issues cascade when a project is hard-deleted). */
export const deleteIssue = async (projectId: string, issueId: string) => {
  const [issue] = await db
    .delete(issues)
    .where(and(eq(issues.id, issueId), eq(issues.projectId, projectId)))
    .returning({ id: issues.id });

  return issue;
};

/** Add a user as an issue assignee (idempotent: unique on issue+user). */

// need to modify it so we can get that the user belongs to this org and this project
export const assignIssue = async (issueId: string, userId: string) => {
  const [assignee] = await db
    .insert(issueAssignees)
    .values({ issueId, userId })
    .returning({ id: issueAssignees.id });

  return assignee;
};

/** Remove a user from an issue's assignees. */
export const unassignIssue = async (issueId: string, userId: string) => {
  const [assignee] = await db
    .delete(issueAssignees)
    .where(
      and(
        eq(issueAssignees.issueId, issueId),
        eq(issueAssignees.userId, userId),
      ),
    )
    .returning({ id: issueAssignees.id });
  return assignee;
};

export const isUserInProject = async (projectId: string, memberId: string) => {
  const [member] = await db
    .select({ id: projectMembers.id })
    .from(projectMembers)
    .where(
      and(
        eq(projectMembers.projectId, projectId),
        eq(projectMembers.userId, memberId),
      ),
    )
    .limit(1);
  return member;
};
