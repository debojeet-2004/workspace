import { db } from "@/database/drizzle";
import {
  members,
  projectMemberRoleEnum,
  projectMembers,
  projects,
  users,
} from "@/database/schema";
import { and, desc, eq, isNull } from "drizzle-orm";

/** List project members with user details. */
export const getProjectMembers = async (orgId: string, projectId: string) => {
  const rows = await db
    .select({
      id: projectMembers.id,
      userId: projectMembers.userId,
      userName: users.name,
      userEmail: users.email,
      userImage: users.image,
      userGender: users.gender,
      role: projectMembers.role,
      joinedAt: projectMembers.joinedAt,
    })
    .from(projectMembers)
    .innerJoin(users, eq(users.id, projectMembers.userId))
    .innerJoin(
      projects,
      and(eq(projects.id, projectMembers.projectId), eq(projects.orgId, orgId)),
    )
    .where(and(eq(projectMembers.orgId, orgId), eq(projects.id, projectId)))
    .orderBy(desc(projectMembers.joinedAt));

  return rows;
};

export const getProjectMember = async (projectId: string, userId: string) => {
  const [member] = await db
    .select({
      id: projectMembers.id,
      userId: projectMembers.userId,
      role: projectMembers.role,
      joinedAt: projectMembers.joinedAt,
    })
    .from(projectMembers)
    .where(
      and(
        eq(projectMembers.projectId, projectId),
        eq(projectMembers.userId, userId),
      ),
    )
    .limit(1);

  return member;
};

export const isUserInOrg = async (orgId: string, userId: string) => {
  const [member] = await db
    .select({ id: members.id })
    .from(members)
    .where(and(eq(members.organizationId, orgId), eq(members.userId, userId)))
    .limit(1);

  return !!member;
};

export const getProjectCreator = async (projectId: string) => {
  const [project] = await db
    .select({ createdBy: projects.createdBy })
    .from(projects)
    .where(and(eq(projects.id, projectId), isNull(projects.deletedAt)))
    .limit(1);

  return project?.createdBy;
};

type DbClient =
  | typeof db
  | Parameters<Parameters<typeof db.transaction>[0]>[0];

export const addProjectMember = async (
  params: {
    orgId: string;
    projectId: string;
    userId: string;
    role: (typeof projectMemberRoleEnum.enumValues)[number];
  },
  tx: DbClient = db,
) => {
  const [member] = await tx
    .insert(projectMembers)
    .values({
      orgId: params.orgId,
      projectId: params.projectId,
      userId: params.userId,
      role: params.role,
    })
    .onConflictDoNothing({
      target: [projectMembers.projectId, projectMembers.userId],
    })
    .returning();

  return member;
};

export const updateProjectMemberRole = async (params: {
  orgId: string;
  projectId: string;
  userId: string;
  role: (typeof projectMemberRoleEnum.enumValues)[number];
}) => {
  const [member] = await db
    .update(projectMembers)
    .set({
      role: params.role,
      updatedAt: new Date(),
    })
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
    .returning({ memberId: projectMembers.id, userId: projectMembers.userId });

  return member;
};
