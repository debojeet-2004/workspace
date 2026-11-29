"use server";

import { getAllProjectsService } from "@/services/projects";

export type projectType = {
  id: string;
  name: string;
  description: string | null;
  slug: string;
  status: "planning" | "active" | "completed" | "on_hold" | "cancelled";
  createdBy: string;
  role: "project_manager" | "developer" | "viewer";
  createdAt: Date;
  updatedAt: Date;
};

export const get_projects = async (input: {
  orgId: string;
  page?: string;
  limit?: string;
}) => {
  return getAllProjectsService(input);
};
