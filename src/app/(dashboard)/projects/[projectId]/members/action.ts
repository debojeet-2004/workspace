"use server";

import { getProjectMembersService } from "@/services/projectmembers";


export type Member = {
  id: string;
  userName: string;
  userEmail: string;
  userImage: string | null;
  userGender: string | null;
  role: "project_manager" | "developer" | "viewer";
  joinedAt: Date;
};


export const getprojectMembers = async(orgId:string, projectId:string) => {
    const res = await getProjectMembersService({
        orgId,
        projectId
    })
    return res
}