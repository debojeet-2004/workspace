import { db } from "@/database/drizzle";
import {
  members,
  projectMemberRoleEnum,
  projectMembers,
  projects,
} from "@/database/schema";
import { and, eq, isNull } from "drizzle-orm";

type ProjectRole = (typeof projectMembers.$inferSelect)["role"];

const isProjectRole = (role: string): role is ProjectRole =>
  projectMemberRoleEnum.enumValues.some(
    (projectMemberRole) => projectMemberRole === role,
  );

export const validateProject = async (orgId: string, projectId: string) => {
  const [project] = await db
    .select({ id: projects.id })
    .from(projects)
    .where(
      and(
        eq(projects.id, projectId),
        eq(projects.orgId, orgId),
        isNull(projects.deletedAt),
      ),
    )
    .limit(1);

  if (!project) {
    return { success: false as const };
  }

  return { success: true as const, id: project.id };
};

export const validateUserInOrg = async (
  orgId: string,
  userId: string,
) => {
  const [member] = await db
    .select({ id: members.userId })
    .from(members)
    .where(and(eq(members.organizationId, orgId), eq(members.userId, userId)))
    .limit(1);

  if (!member) {
    return { success: false as const };
  }

  return { success: true as const, id: member.id };
};

export const validateUserInProject = async (
  projectId: string,
  userId: string,
) => {
  const [member] = await db
    .select({ id: projectMembers.userId })
    .from(projectMembers)
    .innerJoin(
      projects,
      and(
        eq(projects.id, projectMembers.projectId),
        eq(projects.orgId, projectMembers.orgId),
      ),
    )
    .where(
      and(
        eq(projectMembers.projectId, projectId),
        eq(projectMembers.userId, userId),
        isNull(projects.deletedAt),
      ),
    )
    .limit(1);

  if (!member) {
    return { success: false as const };
  }

  return { success: true as const, id: member.id };
};

export const validateProjectRole = async (
  projectRole: string,
  projectId: string,
  userId: string,
) => {
  if (!isProjectRole(projectRole)) {
    return { success: false as const };
  }

  const [member] = await db
    .select({ id: projectMembers.userId })
    .from(projectMembers)
    .innerJoin(
      projects,
      and(
        eq(projects.id, projectMembers.projectId),
        eq(projects.orgId, projectMembers.orgId),
      ),
    )
    .where(
      and(
        eq(projectMembers.projectId, projectId),
        eq(projectMembers.userId, userId),
        eq(projectMembers.role, projectRole),
        isNull(projects.deletedAt),
      ),
    )
    .limit(1);

  if (!member) {
    return { success: false as const };
  }

  return { success: true as const, id: member.id };
};

export const validateUserInProjectAndOrg = async (
  orgId: string,
  projectId: string,
  userId: string,
) => {
  const [member] = await db
    .select({ id: projectMembers.userId })
    .from(projectMembers)
    .innerJoin(
      projects,
      and(
        eq(projects.id, projectMembers.projectId),
        eq(projects.orgId, projectMembers.orgId),
      ),
    )
    .where(
      and(
        eq(projectMembers.orgId, orgId),
        eq(projects.orgId, orgId),
        eq(projectMembers.projectId, projectId),
        eq(projectMembers.userId, userId),
        isNull(projects.deletedAt),
      ),
    )
    .limit(1);

  if (!member) {
    return { success: false as const };
  }

  return { success: true as const, id: member.id };
};