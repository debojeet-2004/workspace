import { db } from "@/database/drizzle";
import { projectMembers, projects, users } from "@/database/schema";
import { and, desc, eq, isNull, ne } from "drizzle-orm";


/** List project members with user details, paginated. */
export const getProjectMembers = async (
  orgId: string,
  projectId: string,
  page: number,
  limit: number,
) => {
  const offset = (page - 1) * limit;

  const rows = await db
    .select({
      // id: projectMembers.id,
      // orgId: projectMembers.orgId,
      // projectId: projectMembers.projectId,
      userId: projectMembers.userId,
      userName: users.name,
      userEmail: users.email,
      userImage: users.image,
      role: projectMembers.role,
      joinedAt: projectMembers.joinedAt,
      // createdAt: projectMembers.createdAt,
      // updatedAt: projectMembers.updatedAt,
    })
    .from(projectMembers)
    .innerJoin(users, eq(users.id, projectMembers.userId))
    .innerJoin(
      projects,
      and(eq(projects.id, projectMembers.projectId), eq(projects.orgId, orgId)),
    )
    .where(and(eq(projectMembers.orgId, orgId), eq(projects.id, projectId)))
    .orderBy(desc(projectMembers.joinedAt))
    .limit(limit + 1)
    .offset(offset);

  const hasMore = rows.length > limit;

  return {
    items: hasMore ? rows.slice(0, limit) : rows,
    hasMore,
  };
};


export const addProjectMember = async (
  orgId: string,
  projectId: string,
  userId: string,
  role: "developer" | "viewer",
) => {
  const [member] = await db
    .insert(projectMembers)
    .values({
      orgId,
      projectId,
      userId,
      role,
    })
    .returning();

  return member;
};

export const updateProjectMemberRole = async (params: {
  orgId: string;
  projectId: string;
  userId: string;
  role: "developer" | "viewer";
}) => {
  const [member] = await db
    .update(projectMembers)
    .set({ role: params.role, updatedAt: new Date() })
    .where(
      and(
        eq(projectMembers.projectId, params.projectId),
        eq(projectMembers.userId, params.userId),
        eq(projectMembers.orgId, params.orgId),
      ),
    )
    .returning();

  return member;
};


export const removeProjectMember = async (params: {
  orgId: string;
  projectId: string;
  userId: string;
}) => {
  const [member] = await db
    .delete(projectMembers)
    .where(
      and(
        eq(projectMembers.projectId, params.projectId),
        eq(projectMembers.userId, params.userId),
        eq(projectMembers.orgId, params.orgId),
      ),
    )
    .returning({ id: projectMembers.id });

  return member;
};