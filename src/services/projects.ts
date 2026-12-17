import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";
import {
  createProject,
  deleteProject,
  getProjectById,
  getProjects,
  slugTaken,
  updateProject,
} from "@/database/repositories/projects/repo";
import {
  orgProjectsTag,
  projectListTag,
  projectTag,
} from "@/lib/cache-tags";
import { failure, success, handleActionError, toSlug } from "./utility";
import { authorize } from "./authorization";
import { projectStatusEnum } from "@/database/schema";

async function getCachedProjects(
  orgId: string,
  userId: string,
  pageNumber: number,
  limitNumber: number,
) {
  "use cache";
  cacheLife("minutes");
  cacheTag(orgProjectsTag(orgId), projectListTag(orgId, userId));
  return getProjects(orgId, userId, pageNumber, limitNumber);
}

async function getCachedProjectById(
  projectId: string,
  orgId: string,
  userId: string,
) {
  "use cache";
  cacheLife("minutes");
  cacheTag(projectTag(orgId, projectId));
  return getProjectById(projectId, orgId, userId);
}

export async function getAllProjectsService(input: {
  orgId: string;
  page?: string | number;
  limit?: string | number;
}) {
  try {
    const access = await authorize("project.list", { orgId: input.orgId });
    if (!access.success) {
      return failure(access.errormessage);
    }

    const pageNumber = Math.max(1, Number(input.page ?? 1) || 1);
    const limitNumber = Math.min(
      50,
      Math.max(1, Number(input.limit ?? 10) || 10),
    );

    const projects = await getCachedProjects(
      input.orgId,
      access.data.userId,
      pageNumber,
      limitNumber,
    );

    return success(projects.items, { hasMore: projects.hasMore });
  } catch (error) {
    return handleActionError(
      "getProjectsService",
      error,
      "Something went wrong while fetching projects.",
    );
  }
}

export const getProjectbyIdService = async (input: {
  projectId: string;
  orgId: string;
}) => {
  try {
    const access = await authorize("project.read", {
      orgId: input.orgId,
      projectId: input.projectId,
    });
    if (!access.success) {
      return failure(access.errormessage);
    }
    const project = await getCachedProjectById(
      input.projectId,
      input.orgId,
      access.data.userId,
    );
    if (!project) {
      return failure("Project not found.");
    }
    return success(project);
  } catch (error) {
    return handleActionError(
      "getProjectByID",
      error,
      "Unable to load this project. Please try again.",
    );
  }
};

const ProjectSchema = z.object({
  name: z.string().trim().min(1, "Project name is required."),
  description: z.string().trim().nullable().optional(),
  slug: z.string().trim().min(1).optional(),
  status: z.enum(projectStatusEnum.enumValues).optional(),
});

export type createProjectSchema = z.infer<typeof ProjectSchema>;

export const createProjectService = async (input: {
  orgId: string;
  project: createProjectSchema;
}) => {
  try {
    const parsed = ProjectSchema.safeParse(input.project);
    if (!parsed.success) {
      return failure(
        parsed.error.issues[0]?.message ?? "Invalid project data.",
      );
    }

    const access = await authorize("project.create", { orgId: input.orgId });
    if (!access.success) return failure(access.errormessage);

    const slug = parsed.data.slug ?? toSlug(parsed.data.name);
    if (!slug) return failure("A valid project name or slug is required.");

    if (await slugTaken(input.orgId, slug)) {
      return failure("A project with this slug already exists.");
    }

    const project = await createProject(input.orgId, access.data.userId, {
      name: parsed.data.name,
      description: parsed.data.description ?? null,
      status: parsed.data.status ?? "planning",
      slug,
    });
    if (!project)
      return failure("Something went wrong in the creation of the project ");

    return success(project);
  } catch (error) {
    return handleActionError(
      "createProjectService",
      error,
      "Unable to create the project. Please try Later.",
    );
  }
};

const updateProjectSchema = ProjectSchema.partial();
export type updateProjectschema = z.infer<typeof updateProjectSchema>;

export const updateProjectService = async (input: {
  orgId: string;
  projectId: string;
  project: updateProjectschema;
}) => {
  try {
    const parsed = updateProjectSchema.safeParse(input.project);
    if (!parsed.success) {
      return failure(
        parsed.error.issues[0]?.message ?? "Invalid project data.",
      );
    }

    if (Object.keys(parsed.data).length === 0) {
      return failure("At least one field is required to update.");
    }

    const access = await authorize("project.update", {
      orgId: input.orgId,
      projectId: input.projectId,
    });
    if (!access.success) return failure(access.errormessage);

    if (
      parsed.data.slug &&
      (await slugTaken(input.orgId, parsed.data.slug, input.projectId))
    ) {
      return failure("A project with this slug already exists.");
    }

    const project = await updateProject(
      input.projectId,
      input.orgId,
      parsed.data,
    );
    if (!project) return failure("Project not found.");

    return success(project);
  } catch (error) {
    return handleActionError(
      "updateProjectService",
      error,
      "Unable to update the proejct. Please try again.",
    );
  }
};

export const deleteProjectService = async (input: {
  projectId: string;
  orgId: string;
}) => {
  try {
    const access = await authorize("project.delete", {
      orgId: input.orgId,
      projectId: input.projectId,
    });
    if (!access.success) {
      return failure(access.errormessage);
    }
    const deleatedproject = await deleteProject(input.projectId, input.orgId);
    if (!deleatedproject) return failure("Project not found.");

    return success({ projectId: deleatedproject.id });
  } catch (error) {
    return handleActionError(
      "deleteProjectService",
      error,
      "Unable to delete the project. Please try again.",
    );
  }
};
