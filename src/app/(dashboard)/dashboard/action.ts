"use server";

import { getProjects } from "@/database/dbOps/projects/action";

export type projectType = {
  id: string;
  orgId: string;
  name: string;
  slug: string;
  description: string | null;
  status: "planning" | "active" | "completed" | "on_hold" | "cancelled";
  createdBy: string;
  role: "project_manager" | "developer" | "viewer";
  createdAt: Date;
  updatedAt: Date;
};

export type ProjectsResponse = {
  success: boolean;
  errormessage?: string;
  data: {
    projects:projectType[]
    hasMore: boolean;
  } | null;
};



export const get_projects = async ({
  orgId,
  userId,
  page,
  limit,
}: {
  orgId: string;
  userId: string;
  page?: string;
  limit?: string;
}) : Promise<ProjectsResponse> => {
  try {

    if (!orgId || !userId) {
      throw new Error("Organization ID and User ID are required.");
    }

    const pageNumber = Number(page ?? 1);
    const limitNumber = Number(limit ?? 10);

    const projects = await getProjects(
      orgId,
      userId,
      pageNumber,
      limitNumber,
    );


    return {
      success: true,
      data: {
        projects: projects.items,
        hasMore: projects.hasMore
      }
    };
  } catch (error) {
    console.error("Get All Projects Error:", error);

    return {
      success: false,
      errormessage:
        error instanceof Error
          ? error.message
          : "Something went wrong while fetching projects.",
      data : null
    };
  }
};
