// src/app/(dashboard)/dashboard/action.ts (or src/actions/projects.ts)
"use server";

// import { getProjectsService } from "@/services/projects";

export const get_projects = async (input: {
  orgId: string;
  page?: string;
  limit?: string;
}) => {
  // return getProjectsService(input);
};
