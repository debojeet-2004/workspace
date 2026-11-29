"use server";

import { createProjectSchema, createProjectService } from "@/services/projects";
import { revalidatePath } from "next/cache";

export const createProject = async (
  orgId: string,
  project: createProjectSchema,
) => {
  const newproject = createProjectService({
    orgId,
    project,
  });

  revalidatePath("/projects");
  return newproject;
};
