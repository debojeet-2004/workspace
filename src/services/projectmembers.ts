import { cacheLife, cacheTag } from "next/cache";
import {
  addProjectMember,
  getProjectCreator,
  getProjectMember,
  getProjectMembers,
  isUserInOrg,
  removeProjectMember,
  updateProjectMemberRole,
} from "@/database/repositories/projectMembers/repo";
import { projectMembersTag } from "@/lib/cache-tags";
import { projectMemberRoleEnum } from "@/database/schema";
import { authorize } from "./authorization";
import { failure, handleActionError, isUuid, success } from "./utility";
import { z } from "zod";

export async function getCachedProjectMembers(
  orgId: string,
  projectId: string,
) {
  "use cache";
  cacheLife("minutes");
  cacheTag(projectMembersTag(orgId, projectId));
  return getProjectMembers(orgId, projectId);
}

const RoleSchema = z.enum(projectMemberRoleEnum.enumValues);
export type ProjectMemberRole = z.infer<typeof RoleSchema>;

export const getProjectMembersService = async (input: {
  orgId: string;
  projectId: string;
}) => {
  try {
    if (!isUuid(input.orgId)) return failure("Invalid organization ID.");
    if (!isUuid(input.projectId)) return failure("Invalid project ID.");

    const access = await authorize("project.members.read", {
      orgId: input.orgId,
      projectId: input.projectId,
    });
    if (!access.success) return failure(access.errormessage);

    const members = await getCachedProjectMembers(input.orgId, input.projectId);
    return success(members);
  } catch (error) {
    return handleActionError(
      "getProjectMembersService",
      error,
      "Unable to fetch project members. Please try again.",
    );
  }
};

export const addProjectMemberService = async (input: {
  orgId: string;
  projectId: string;
  userId: string;
  role?: ProjectMemberRole;
}) => {
  try {
    if (!isUuid(input.orgId)) return failure("Invalid organization ID.");
    if (!isUuid(input.projectId)) return failure("Invalid project ID.");
    if (!isUuid(input.userId)) return failure("Invalid user ID.");

    const role = input.role ?? "viewer";
    const roleValidation = RoleSchema.safeParse(role);
    if (!roleValidation.success) {
      return failure("Invalid project role.");
    }

    const access = await authorize("project.members.manage", {
      orgId: input.orgId,
      projectId: input.projectId,
    });
    if (!access.success) return failure(access.errormessage);

    // 1. Verify target user is in the organization
    // (Required by FK constraint: project_members_member_fk)
    const userInOrg = await isUserInOrg(input.orgId, input.userId);
    if (!userInOrg) {
      return failure("User is not a member of this organization.");
    }

    // 2. Check if user is already in this project
    const existingMember = await getProjectMember(
      input.projectId,
      input.userId,
    );
    if (existingMember) {
      return failure("User is already a member of this project.");
    }

    const newMember = await addProjectMember({
      orgId: input.orgId,
      projectId: input.projectId,
      userId: input.userId,
      role: roleValidation.data,
    });
    if (!newMember) {
      return failure("Unable to add member to the project.");
    }

    return success(newMember);
  } catch (error) {
    return handleActionError(
      "addProjectMemberService",
      error,
      "Unable to add member to the project. Please try again.",
    );
  }
};

export const updateProjectMemberService = async (input: {
  orgId: string;
  projectId: string;
  userId: string;
  role: ProjectMemberRole;
}) => {
  try {
    if (!isUuid(input.orgId)) return failure("Invalid organization ID.");
    if (!isUuid(input.projectId)) return failure("Invalid project ID.");
    if (!isUuid(input.userId)) return failure("Invalid user ID.");

    const roleValidation = RoleSchema.safeParse(input.role);
    if (!roleValidation.success) {
      return failure("Invalid project role.");
    }

    const access = await authorize("project.members.manage", {
      orgId: input.orgId,
      projectId: input.projectId,
    });
    if (!access.success) return failure(access.errormessage);

    // 1. Verify user is currently a member of this project
    const existingMember = await getProjectMember(
      input.projectId,
      input.userId,
    );
    if (!existingMember) {
      return failure("User is not a member of this project.");
    }

    // 2. Protect creator: Project creator must remain a project_manager
    const creatorId = await getProjectCreator(input.projectId);
    if (
      input.userId === creatorId &&
      roleValidation.data !== "project_manager"
    ) {
      return failure("The project creator must remain a project manager.");
    }

    const updated = await updateProjectMemberRole({
      orgId: input.orgId,
      projectId: input.projectId,
      userId: input.userId,
      role: roleValidation.data,
    });
    if (!updated) {
      return failure("Unable to update member role.");
    }

    return success(updated);
  } catch (error) {
    return handleActionError(
      "updateProjectMemberService",
      error,
      "Unable to update member role. Please try again.",
    );
  }
};

export const removeProjectMemberService = async (input: {
  orgId: string;
  projectId: string;
  userId: string;
}) => {
  try {
    if (!isUuid(input.orgId)) return failure("Invalid organization ID.");
    if (!isUuid(input.projectId)) return failure("Invalid project ID.");
    if (!isUuid(input.userId)) return failure("Invalid member ID.");

    const access = await authorize("project.members.manage", {
      orgId: input.orgId,
      projectId: input.projectId,
    });
    if (!access.success) return failure(access.errormessage);

    // 1. Verify user is currently a member of this project
    const existingMember = await getProjectMember(
      input.projectId,
      input.userId,
    );
    if (!existingMember) {
      return failure("User is not a member of this project.");
    }

    // 2. Protect creator: Creator cannot be removed from their project
    const creatorId = await getProjectCreator(input.projectId);
    if (input.userId === creatorId) {
      return failure("The project creator cannot be removed from the project.");
    }

    const deleted = await removeProjectMember({
      orgId: input.orgId,
      projectId: input.projectId,
      userId: input.userId,
    });
    if (!deleted) {
      return failure("Unable to remove member from the project.");
    }

    return success({ memberId: deleted.memberId });
  } catch (error) {
    return handleActionError(
      "removeProjectMemberService",
      error,
      "Unable to remove member from the project. Please try again.",
    );
  }
};
