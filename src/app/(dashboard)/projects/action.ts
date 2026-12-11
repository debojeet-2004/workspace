"use server";

import {
  createProjectSchema,
  createProjectService,
  deleteProjectService,
} from "@/services/projects";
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

export async function deleteProjectAction(input: {
  projectId: string;
  orgId: string;
}) {
  const result = await deleteProjectService(input);

  if (result.success) {
    // refresh the projects list so the deleted card disappears
    revalidatePath("/projects");
    // add revalidatePath("/dashboard") too if the dashboard lists projects
  }

  return result;
}
