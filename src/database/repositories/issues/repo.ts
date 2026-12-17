import { db } from "@/database/drizzle";
import {
  issuePriorityEnum,
  issueStatusEnum,
  issueTypeEnum,
  issueAssignees,
  issues,
  projectMembers,
  projects,
  users,
} from "@/database/schema";
import {
  and,
  asc,
  count,
  desc,
  eq,
  ilike,
  inArray,
  isNull,
  or,
  sql,
} from "drizzle-orm";

export type IssueStatus = (typeof issueStatusEnum.enumValues)[number];
export type IssuePriority = (typeof issuePriorityEnum.enumValues)[number];
export type IssueType = (typeof issueTypeEnum.enumValues)[number];

export type IssueListOptions = {
  offset?: number;
  limit?: number;
  status?: IssueStatus;
  type?: IssueType;
  priority?: IssuePriority;
  search?: string;
  newestFirst?: boolean;
  includeMeta?: boolean;
};

export const getIssues = async (
  orgId: string,
  projectId: string,
  options: IssueListOptions = {},
) => {
  const search = options.search?.trim();
  const baseConditions = [
    eq(projects.orgId, orgId),
    eq(issues.projectId, projectId),
    isNull(projects.deletedAt),
    options.type ? eq(issues.type, options.type) : undefined,
    options.priority ? eq(issues.priority, options.priority) : undefined,
    search
      ? or(
          ilike(issues.title, `%${search}%`),
          ilike(users.name, `%${search}%`),
          ilike(sql<string>`${issues.id}::text`, `%${search}%`),
        )
      : undefined,
  ];
  const where = and(
    ...baseConditions,
    options.status ? eq(issues.status, options.status) : undefined,
  );
  const countWhere = and(...baseConditions);
  const offset = Math.max(0, options.offset ?? 0);
  const limit =
    options.limit === undefined ? undefined : Math.max(1, options.limit);

  const rowsQuery = db
    .select({
      id: issues.id,
      title: issues.title,
      type: issues.type,
      status: issues.status,
      priority: issues.priority,
      deadline: issues.deadline,
      createdBy: users.name,
      userAvator: users.image,
    })
    .from(issues)
    .innerJoin(
      projects,
      and(eq(projects.id, issues.projectId), isNull(projects.deletedAt)),
    )
    .leftJoin(users, eq(issues.createdBy, users.id))
    .where(where)
    .orderBy(
      options.newestFirst === false
        ? asc(issues.createdAt)
        : desc(issues.createdAt),
      options.newestFirst === false ? asc(issues.id) : desc(issues.id),
    );
  const rowsPromise =
    limit === undefined
      ? offset > 0
        ? rowsQuery.offset(offset)
        : rowsQuery
      : rowsQuery.limit(limit).offset(offset);

  if (options.includeMeta === false) {
    const rows = await rowsPromise;
    return {
      rows,
      total: rows.length,
      statusCounts: [] as Array<{ status: IssueStatus; total: number }>,
    };
  }

  const totalPromise = db
    .select({ total: count() })
    .from(issues)
    .innerJoin(
      projects,
      and(eq(projects.id, issues.projectId), isNull(projects.deletedAt)),
    )
    .leftJoin(users, eq(issues.createdBy, users.id))
    .where(where);

  const statusCountsPromise = db
    .select({ status: issues.status, total: count() })
    .from(issues)
    .innerJoin(
      projects,
      and(eq(projects.id, issues.projectId), isNull(projects.deletedAt)),
    )
    .leftJoin(users, eq(issues.createdBy, users.id))
    .where(countWhere)
    .groupBy(issues.status);

  const [rows, [{ total }], statusCounts] = await Promise.all([
    rowsPromise,
    totalPromise,
    statusCountsPromise,
  ]);

  return { rows, total, statusCounts };
};

/** Single issue with all columns, plus its assignees. */
export const getIssueById = async (
  orgId: string,
  projectId: string,
  issueId: string,
) => {
  const [[issue], assignees] = await Promise.all([
    db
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
        createdById: issues.createdBy,
        createdBy: users.name,
        userAvator: users.image,
        updatedAt: issues.updatedAt,
        createdAt: issues.createdAt,
      })
      .from(issues)
      .innerJoin(
        projects,
        and(eq(projects.id, issues.projectId), isNull(projects.deletedAt)),
      )
      .leftJoin(users, eq(users.id, issues.createdBy))
      .where(
        and(
          eq(projects.orgId, orgId),
          eq(issues.projectId, projectId),
          eq(issues.id, issueId),
        ),
      )
      .limit(1),
    db
      .select({
        userId: issueAssignees.userId,
        userName: users.name,
        userAvator: users.image,
      })
      .from(issueAssignees)
      .innerJoin(users, and(eq(users.id, issueAssignees.userId)))
      .where(eq(issueAssignees.issueId, issueId)),
  ]);

  if (!issue) return undefined;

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
    .select({ id: projectMembers.id, role: projectMembers.role })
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
