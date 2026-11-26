import z from "zod";
import {
  assignIssue,
  createIssue,
  deleteIssue,
  getIssueById,
  getIssues,
  isUserInProject,
  unassignIssue,
  updateIssue,
} from "@/database/repositories/issues/repo";
import {
  failure,
  handleActionError,
  success,
  isUuid,
} from "./utility";
import {
  issuePriorityEnum,
  issueStatusEnum,
  issueTypeEnum,
} from "@/database/schema";
import { authorize } from "./authorization";

export async function getAllIssuesService(input: {
  orgId: string;
  projectId: string;
}) {
  try {
    const access = await authorize("issue.read", {
      orgId: input.orgId,
      projectId: input.projectId,
    });
    if (!access.success) {
      return failure(access.errormessage);
    }
    const { rows } = await getIssues(input.orgId, input.projectId);
    return success(rows);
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

    const issue = await createIssue(
      access.data.userId,
      input.projectId,
      parsed.data,
    );
    if (!issue) return failure("Unable to create the issue.");

    return success(issue);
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
  orgId: string,
  projectId: string,
  issueId: string
  assigneeId: string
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
      input.issueId
    );
    if (!issue) return failure("Issue not found.");

    // If assigning someone else, also verify they are a member of this project
    if (targetUserId !== access.data.userId) {
      const member = await isUserInProject(
        input.projectId,
        targetUserId
      );
      if (!member)
        return failure("Assignee is not a member of this project.");
    }

    const assignee = await assignIssue(
      input.issueId,
      targetUserId
    )
    if (!assignee) return failure("User is already assigned to this issue.")

    return success({ id: assignee.id })

  } catch (error) {
    return handleActionError(
      "assignIssueService",
      error,
      "Unable to assign issue. Please try again.",
    );
  }
}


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

    const issue = await getIssueById(input.orgId, input.projectId, input.issueId);
    if (!issue) {
      return failure("Issue not found.");
    }

    const removed = await unassignIssue(input.issueId, targetUserId);

    if (!removed) 
      return failure("User is not assigned to this issue.");

    return success({ id: removed.id });
  } catch (error) {
    return handleActionError(
      "unAssignIssueService",
      error,
      "Unable to unassign issue. Please try again.",
    );
  }
};