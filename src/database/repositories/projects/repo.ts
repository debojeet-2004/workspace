import { db } from "@/database/drizzle";
import { projectMembers, projects, users } from "@/database/schema";
import { and, desc, eq, isNull, ne } from "drizzle-orm";

export const getProjects = async (
  orgId: string,
  userId: string,
  page: number,
  limit: number,
) => {
  const offset = (page - 1) * limit;

  // Starts from project_members so `project_members_user_idx` is used.
  const rows = await db
    .select({
      id: projects.id,
      orgId: projects.orgId,
      name: projects.name,
      description: projects.description,
      slug: projects.slug,
      status: projects.status,
      createdBy: projects.createdBy,
      role: projectMembers.role,
      createdAt: projects.createdAt,
      updatedAt: projects.updatedAt,
    })
    .from(projectMembers)
    .innerJoin(
      projects,
      and(
        eq(projects.id, projectMembers.projectId),
        isNull(projects.deletedAt),
      ),
    )
    .where(
      and(
        eq(projectMembers.orgId, orgId),
        eq(projectMembers.userId, userId),
        eq(projects.orgId, orgId),
      ),
    )
    // Stable order so pagination never repeats/skips rows.
    .orderBy(desc(projects.createdAt), desc(projects.id))
    .limit(limit + 1)
    .offset(offset);

  // One extra row tells us whether a next page exists (no COUNT query).
  const hasMore = rows.length > limit;

  return {
    items: hasMore ? rows.slice(0, limit) : rows,
    hasMore,
  };
};

export const getProjectIdById = async (
  projectId: string,
  orgId: string,
  userId: string,
) => {
  const [project] = await db
    .select({
      id: projects.id,
    })
    .from(projects)
    .innerJoin(users, eq(projects.createdBy, users.id))
    .innerJoin(
      projectMembers,
      and(
        eq(projectMembers.projectId, projects.id),
        eq(projectMembers.orgId, projects.orgId),
        eq(projectMembers.userId, userId),
      ),
    )
    .where(
      and(
        eq(projects.id, projectId),
        eq(projects.orgId, orgId),
        isNull(projects.deletedAt),
      ),
    )
    .limit(1);

  return project;
};

export const getProjectById = async (
  projectId: string,
  orgId: string,
  userId: string,
) => {
  const [project] = await db
    .select({
      id: projects.id,
      orgId: projects.orgId,
      name: projects.name,
      description: projects.description,
      slug: projects.slug,
      status: projects.status,
      createdBy: users.name,
      updatedAt: projects.updatedAt,
      createdAt: projects.createdAt,
      deletedAt: projects.deletedAt,
      role: projectMembers.role,
    })
    .from(projects)
    .innerJoin(users, eq(projects.createdBy, users.id))
    .innerJoin(
      projectMembers,
      and(
        eq(projectMembers.projectId, projects.id),
        eq(projectMembers.orgId, projects.orgId),
        eq(projectMembers.userId, userId),
      ),
    )
    .where(
      and(
        eq(projects.id, projectId),
        eq(projects.orgId, orgId),
        isNull(projects.deletedAt),
      ),
    )
    .limit(1);

  return project;
};

/**
 * Creates the project AND its creator's membership in one transaction, so a
 * project can never exist without a project_manager.
 */

export type Project = typeof projects.$inferSelect;

export type CreateProjectInput = Pick<
  Project,
  "name" | "description" | "status"
>;

export const createProject = async (
  orgId: string,
  userId: string,
  data: CreateProjectInput & { slug: string },
) => {
  return await db.transaction(async (tx) => {
    const [project] = await tx
      .insert(projects)
      .values({
        orgId,
        createdBy: userId,
        name: data.name,
        slug: data.slug,
        description: data.description,
        status: data.status,
      })
      .returning();

    await tx.insert(projectMembers).values({
      orgId,
      projectId: project?.id!,
      userId,
      role: "project_manager",
    });

    return project;
  });
};

// Partial update; only provided fields are written.

export type UpdateProjectInput = Partial<
  Pick<Project, "name" | "description" | "slug" | "status">
>;

export const updateProject = async (
  projectId: string,
  orgId: string,
  data: UpdateProjectInput,
) => {
  const [updatedProject] = await db
    .update(projects)
    .set({
      ...(data.name !== undefined && { name: data.name }),
      ...(data.slug !== undefined && { slug: data.slug }),
      ...(data.description !== undefined && {
        description: data.description,
      }),
      ...(data.status !== undefined && { status: data.status }),
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(projects.id, projectId),
        eq(projects.orgId, orgId),
        isNull(projects.deletedAt),
      ),
    )
    .returning({
      id: projects.id,
    });

  if (!updatedProject) return undefined;

  const [project] = await db
    .select({
      name: projects.name,
      slug: projects.slug,
      status: projects.status,
      description: projects.description,
      createdBy: users.name,
    })
    .from(projects)
    .innerJoin(users, eq(projects.createdBy, users.id))
    .where(eq(projects.id, updatedProject.id))
    .limit(1);

  return project;
};

/**
 * Soft delete: keeps issues/documents/knowledge history intact for the AI,
 * while the project disappears from listings and access checks.
 */
export const deleteProject = async (projectId: string, orgId: string) => {
  const [project] = await db
    .update(projects)
    .set({ deletedAt: new Date(), updatedAt: new Date() })
    .where(
      and(
        eq(projects.id, projectId),
        eq(projects.orgId, orgId),
        isNull(projects.deletedAt),
      ),
    )
    .returning({ id: projects.id });

  return project;
};

// Same slug already taken in this org by a DIFFERENT project?
export const slugTaken = async (
  orgId: string,
  slug: string,
  exceptProjectId?: string,
) => {
  const [project] = await db
    .select({ id: projects.id })
    .from(projects)
    .where(
      and(
        eq(projects.orgId, orgId),
        eq(projects.slug, slug),
        isNull(projects.deletedAt),
        exceptProjectId ? ne(projects.id, exceptProjectId) : undefined,
      ),
    )
    .limit(1);

  return !!project;
};

export const getprojectDesc = async (input: {
  orgId: string;
  userId: string;
  projectId: string;
}) => {
  const [res] = await db
    .select({
      description: projects.description,
    })
    .from(projects)
    .where(
      and(
        eq(projects.id, input.projectId),
        eq(projects.orgId, input.orgId),
        eq(projects.createdBy, input.userId),
      ),
    )
    .limit(1);

  return res;
};
