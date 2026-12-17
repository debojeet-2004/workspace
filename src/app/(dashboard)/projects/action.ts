"use server";

import {
  createProjectSchema,
  createProjectService,
  deleteProjectService,
} from "@/services/projects";
import { orgProjectsTag, projectTag } from "@/lib/cache-tags";
import { revalidatePath, updateTag } from "next/cache";

export const createProject = async (
  orgId: string,
  project: createProjectSchema,
) => {
  const newproject = await createProjectService({
    orgId,
    project,
  });

  if (newproject.success) {
    updateTag(orgProjectsTag(orgId));
    revalidatePath("/projects");
    revalidatePath("/dashboard");
  }
  return newproject;
};

export async function deleteProjectAction(input: {
  projectId: string;
  orgId: string;
}) {
  const result = await deleteProjectService(input);

  if (result.success) {
    updateTag(orgProjectsTag(input.orgId));
    updateTag(projectTag(input.orgId, input.projectId));
    revalidatePath("/projects");
    revalidatePath("/dashboard");
  }

  return result;
}
