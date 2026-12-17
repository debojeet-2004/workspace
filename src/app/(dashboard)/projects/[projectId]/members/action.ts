"use server";

import { acceptInvitation, inviteMember } from "@/services/projectinvite";
import { getProjectMembersService } from "@/services/projectmembers";
import { orgProjectsTag, projectMembersTag } from "@/lib/cache-tags";
import { revalidatePath, updateTag } from "next/cache";

export type Member = {
  id: string;
  userName: string;
  userEmail: string;
  userImage: string | null;
  userGender: string | null;
  role: "project_manager" | "developer" | "viewer";
  joinedAt: Date;
};

export const getprojectMembers = async (orgId: string, projectId: string) => {
  const res = await getProjectMembersService({
    orgId,
    projectId,
  });
  return res;
};


export const addProjectMember = async (
  orgId: string,
  projectId: string,
  email: string,
  role: "project_manager" | "developer" | "viewer",
) => {
  const result = await inviteMember({ orgId, projectId, email, role });

  if (result.success) {
    revalidatePath(`/projects/${projectId}/members`);
  }

  return result;
};


export const acceptProjectInvitation = async (invitationId: string) => {
  const result = await acceptInvitation({ invitationId });

  if (result.success) {
    updateTag(projectMembersTag(result.data.orgId, result.data.projectId));
    updateTag(orgProjectsTag(result.data.orgId));
    revalidatePath("/dashboard");
    revalidatePath("/projects");
    revalidatePath(`/projects/${result.data.projectId}/members`);
  }

  return result;
};