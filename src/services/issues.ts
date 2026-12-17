import { cacheLife, cacheTag } from "next/cache";
import z from "zod";
import { getIssueComments } from "@/database/repositories/issueComments/repo";
import {
  assignIssue,
  createIssue,
  deleteIssue,
  getIssueById,
  getIssues,
  isUserInProject,
  unassignIssue,
  updateIssue,
  type IssueListOptions,
} from "@/database/repositories/issues/repo";
import { getCachedProjectMembers } from "./projectmembers";
import { projectIssuesTag } from "@/lib/cache-tags";
import { getCurrentUser } from "@/lib/session";
import { failure, handleActionError, success, isUuid } from "./utility";
import {
  issuePriorityEnum,
  issueStatusEnum,
  issueTypeEnum,
} from "@/database/schema";
import { authorize } from "./authorization";

async function getCachedIssues(
  orgId: string,
  projectId: string,
  options: {
    offset: number | undefined;
    limit: number | undefined;
    status: IssueListOptions["status"];
    type: IssueListOptions["type"];
    priority: IssueListOptions["priority"];
    search: string | undefined;
    newestFirst: boolean;
    includeMeta: boolean;
  },
) {
  "use cache";
  cacheLife("minutes");
  cacheTag(projectIssuesTag(orgId, projectId));
  return getIssues(orgId, projectId, options);
}

export async function getAllIssuesService(
  input: {
    orgId: string;
    projectId: string;
  } & IssueListOptions,
) {
  try {
    if (
      input.offset !== undefined &&
      (!Number.isInteger(input.offset) || input.offset < 0)
    ) {
      return failure("Invalid issue list offset.");
    }
    if (
      input.limit !== undefined &&
      (!Number.isInteger(input.limit) || input.limit < 1)
    ) {
      return failure("Invalid issue list page size.");
    }

    const access = await authorize("issue.read", {
      orgId: input.orgId,
      projectId: input.projectId,
    });
    if (!access.success) {
      return failure(access.errormessage);
    }
    const { rows, total, statusCounts } = await getCachedIssues(
      input.orgId,
      input.projectId,
      {
        offset: input.offset,
        limit:
          input.limit === undefined ? undefined : Math.min(input.limit, 500),
        status: input.status,
        type: input.type,
        priority: input.priority,
        search: input.search?.trim() || undefined,
        newestFirst: input.newestFirst ?? true,
        includeMeta: input.includeMeta ?? true,
      },
    );
    const serializableRows = rows.map((row) => ({
      ...row,
      deadline: row.deadline?.toISOString() ?? null,
    }));
    const role = "role" in access.data ? access.data.role : null;
    const canDelete = role === "developer" || role === "project_manager";
    return success(serializableRows, { total, statusCounts, canDelete });
  } catch (error) {
    return handleActionError(
      "getAllIssuesService",
      error,
      "Unable to load issues. Please try again.",
    );
  }
}

export const IssueSchema = z.object({
  title: z.string().trim().min(1, "A valid issue title is required."),
  content: z.string().optional(),
  type: z.enum(issueTypeEnum.enumValues).optional(),
  status: z.enum(issueStatusEnum.enumValues).optional(),
  priority: z.enum(issuePriorityEnum.enumValues).optional(),
  deadline: z.coerce.date().nullable().optional(),
  reviewers: z.array(z.string().min(1)).optional(),
});

export type IssueServiceInput = z.infer<typeof IssueSchema>;
export const createIssueService = async (input: {
  orgId: string;
  projectId: string;
  issue: IssueServiceInput;
}) => {
  try {
    const parsed = IssueSchema.safeParse(input.issue);
    if (!parsed.success) {
      return failure(parsed.error.issues[0]?.message ?? "Invalid issue data.");
    }
    const access = await authorize("issue.create", {
      orgId: input.orgId,
      projectId: input.projectId,
    });
    if (!access.success) return failure(access.errormessage);

    const [issue, currentUser] = await Promise.all([
      createIssue(access.data.userId, input.projectId, parsed.data),
      getCurrentUser(),
    ]);
    if (!issue) return failure("Unable to create the issue.");

    return success({
      ...issue,
      createdByName: currentUser?.name ?? "You",
      userAvator: currentUser?.image ?? null,
    });
  } catch (error) {
    return handleActionError(
      "createIssueService",
      error,
      "Unable to create the issue. Please try again.",
    );
  }
};

export const UpdateIssueSchema = IssueSchema.partial();
export type UpdateIssueInput = z.infer<typeof UpdateIssueSchema>;
export const updateIssueService = async (input: {
  projectId: string;
  orgId: string;
  issueId: string;
  issue: UpdateIssueInput;
}) => {
  try {
    if (!isUuid(input.issueId)) {
      return failure("Invalid issue ID.");
    }
    const parsed = UpdateIssueSchema.safeParse(input.issue);
    if (!parsed.success) {
      return failure(parsed.error.issues[0]?.message ?? "Invalid issue data.");
    }
    if (Object.keys(parsed.data).length === 0) {
      return failure("At least one field is required to update.");
    }
    const access = await authorize("issue.update", {
      orgId: input.orgId,
      projectId: input.projectId,
    });
    if (!access.success) return failure(access.errormessage);

    const updatedIssue = await updateIssue(
      input.orgId,
      input.projectId,
      input.issueId,
      parsed.data,
    );
    if (!updatedIssue) return failure("Issue not found.");

    return success(updatedIssue);
  } catch (error) {
    return handleActionError(
      "updateIssueService",
      error,
      "Unable to update the issue. Please try again.",
    );
  }
};

export const deleteIssueService = async (input: {
  projectId: string;
  orgId: string;
  issueId: string;
}) => {
  try {
    if (!isUuid(input.issueId)) {
      return failure("Invalid issue ID.");
    }
    const access = await authorize("issue.delete", {
      orgId: input.orgId,
      projectId: input.projectId,
    });
    if (!access.success) return failure(access.errormessage);

    const deletedIssue = await deleteIssue(input.projectId, input.issueId);
    if (!deletedIssue) return failure("Issue not found.");

    return success({ issueId: deletedIssue.id });
  } catch (error) {
    return handleActionError(
      "deleteIssueService",
      error,
      "Unable to delete issue. Please try again.",
    );
  }
};

export const assignIssueService = async (input: {
  orgId: string;
  projectId: string;
  issueId: string;
  assigneeId: string;
}) => {
  try {
    if (!isUuid(input.issueId)) {
      return failure("Invalid issue ID.");
    }
    const access = await authorize("issue.assign", {
      orgId: input.orgId,
      projectId: input.projectId,
    });
    if (!access.success) return failure(access.errormessage);

    const targetUserId = input.assigneeId ?? access.data.userId;
    if (!isUuid(targetUserId)) return failure("Invalid assignee ID.");

    // Verify issue actually belongs to this org + project
    const issue = await getIssueById(
      input.orgId,
      input.projectId,
      input.issueId,
    );
    if (!issue) return failure("Issue not found.");
    if (issue.createdById !== access.data.userId) {
      return failure("Only the issue creator can assign this issue.");
    }

    const member = await isUserInProject(input.projectId, targetUserId);
    if (!member) return failure("Assignee is not a member of this project.");
    if (member.role !== "developer" && member.role !== "project_manager") {
      return failure(
        "Issues can only be assigned to developers or project managers.",
      );
    }

    const assignee = await assignIssue(input.issueId, targetUserId);
    if (!assignee) return failure("User is already assigned to this issue.");

    return success({ id: assignee.id });
  } catch (error) {
    return handleActionError(
      "assignIssueService",
      error,
      "Unable to assign issue. Please try again.",
    );
  }
};

export const unAssignIssueService = async (input: {
  orgId: string;
  projectId: string;
  issueId: string;
  assigneeId?: string;
}) => {
  try {
    if (!isUuid(input.issueId)) {
      return failure("Invalid issue ID.");
    }

    const access = await authorize("issue.assign", {
      orgId: input.orgId,
      projectId: input.projectId,
    });
    if (!access.success) return failure(access.errormessage);

    const targetUserId = input.assigneeId ?? access.data.userId;
    if (!isUuid(targetUserId)) {
      return failure("Invalid assignee ID.");
    }

    const issue = await getIssueById(
      input.orgId,
      input.projectId,
      input.issueId,
    );
    if (!issue) {
      return failure("Issue not found.");
    }
    if (issue.createdById !== access.data.userId) {
      return failure("Only the issue creator can unassign members.");
    }

    const removed = await unassignIssue(input.issueId, targetUserId);

    if (!removed) return failure("User is not assigned to this issue.");

    return success({ id: removed.id });
  } catch (error) {
    return handleActionError(
      "unAssignIssueService",
      error,
      "Unable to unassign issue. Please try again.",
    );
  }
};

export const getIssueByIdService = async (input: {
  orgId: string;
  projectId: string;
  issueId: string;
}) => {
  try {
    const access = await authorize("issue.read", {
      orgId: input.orgId,
      projectId: input.projectId,
    });
    if (!access.success) {
      return failure(access.errormessage);
    }
    const issue = await getIssueById(
      input.orgId,
      input.projectId,
      input.issueId,
    );
    if (!issue) return failure("Issue Not Found");
    const { createdById, ...issueDetails } = issue;
    const projectRole = "role" in access.data ? access.data.role : null;
    return success({
      ...issueDetails,
      canAssign:
        createdById === access.data.userId &&
        (projectRole === "developer" || projectRole === "project_manager"),
      canComment:
        projectRole === "developer" || projectRole === "project_manager",
    });
  } catch (error) {
    return handleActionError(
      "getIssueById",
      error,
      "Unable to get the  issue. Please try again.",
    );
  }
};

export const getIssueDrawerDataService = async (input: {
  orgId: string;
  projectId: string;
  issueId: string;
  includeMembers?: boolean;
}) => {
  try {
    if (!isUuid(input.issueId)) {
      return failure("Invalid issue ID.");
    }

    const access = await authorize("issue.read", {
      orgId: input.orgId,
      projectId: input.projectId,
    });
    if (!access.success) {
      return failure(access.errormessage);
    }

    const projectRole = "role" in access.data ? access.data.role : null;
    const canComment =
      projectRole === "developer" || projectRole === "project_manager";

    const [issue, comments, members] = await Promise.all([
      getIssueById(input.orgId, input.projectId, input.issueId),
      canComment ? getIssueComments(input.issueId) : Promise.resolve([]),
      input.includeMembers && canComment
        ? getCachedProjectMembers(input.orgId, input.projectId)
        : Promise.resolve(null),
    ]);

    if (!issue) return failure("Issue Not Found");

    const { createdById, ...issueDetails } = issue;
    const canAssign = createdById === access.data.userId && canComment;

    const assignableMembers = members
      ? members.filter(
          (
            member,
          ): member is typeof member & {
            role: "developer" | "project_manager";
          } =>
            member.role === "developer" || member.role === "project_manager",
        )
      : null;

    return success({
      issue: {
        ...issueDetails,
        canAssign,
        canComment,
      },
      comments,
      assignableMembers,
    });
  } catch (error) {
    return handleActionError(
      "getIssueDrawerDataService",
      error,
      "Unable to load issue details. Please try again.",
    );
  }
};
