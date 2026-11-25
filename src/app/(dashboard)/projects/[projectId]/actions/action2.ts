"use server";

import { getCurrentUser } from "@/lib/session";
import {
  createIssue,
  getIssues,
  type CreateIssueInput as DatabaseCreateIssueInput,
} from "@/database/repositories/issues/action";
import { getProjectById } from "@/database/repositories/projects/action";
import { validateUserInProjectAndOrg } from "@/database/repositories/validation";
import {
  issuePriorityEnum,
  issueStatusEnum,
  issueTypeEnum,
} from "@/database/schema";

type ActionFailure = {
  success: false;
  errormessage: string;
};

const failure = (errormessage: string): ActionFailure => ({
  success: false,
  errormessage,
});

const handleActionError = (
  action: string,
  error: unknown,
  message: string,
): ActionFailure => {
  console.error(`${action} failed:`, error);
  return failure(message);
};

const authorizeProjectMember = async (orgId: string, projectId: string) => {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false as const, errormessage: "Authentication required." };
  }

  const membership = await validateUserInProjectAndOrg(
    orgId,
    projectId,
    user.id,
  );
  if (!membership.success) {
    return {
      success: false as const,
      errormessage: "Project not found or you do not have access to it.",
    };
  }

  return { success: true as const, userId: user.id };
};

const isEnumValue = (value: unknown, values: readonly string[]) =>
  typeof value === "string" && values.some((entry) => entry === value);

export const getProjectByID = async ({
  projectId,
  orgId,
}: {
  projectId: string;
  orgId: string;
}) => {
  try {
    if (!orgId || !projectId) {
      return failure("Organization ID and project ID are required.");
    }

    const access = await authorizeProjectMember(orgId, projectId);
    if (!access.success) {
      return failure(access.errormessage);
    }

    const project = await getProjectById(projectId, orgId);
    if (!project) {
      return failure("Project not found.");
    }

    return { success: true as const, project };
  } catch (error) {
    return handleActionError(
      "getProjectByID",
      error,
      "Unable to load this project. Please try again.",
    );
  }
};

export const getAllIssues = async ({
  orgId,
  projectId,
}: {
  orgId: string;
  projectId: string;
}) => {
  try {
    if (!orgId || !projectId) {
      return failure("Organization ID and project ID are required.");
    }

    const access = await authorizeProjectMember(orgId, projectId);
    if (!access.success) {
      return failure(access.errormessage);
    }

    const result = await getIssues(orgId, projectId);
    return { success: true as const, data: result.rows };
  } catch (error) {
    return handleActionError(
      "getAllIssues",
      error,
      "Unable to load issues. Please try again.",
    );
  }
};

type IssueStatus = (typeof issueStatusEnum.enumValues)[number];
type IssueType = (typeof issueTypeEnum.enumValues)[number];
type IssuePriority = (typeof issuePriorityEnum.enumValues)[number];

export type CreateIssueInput = {
  title: string;
  content?: string;
  type?: IssueType;
  status?: IssueStatus;
  priority?: IssuePriority;
  deadline?: string;
  reviewers?: string[];
};

export const createNewIssue = async ({
  orgId,
  projectId,
  issue,
}: {
  orgId: string;
  projectId: string;
  issue: CreateIssueInput;
}) => {
  try {
    if (!orgId || !projectId) {
      return failure("Organization ID and project ID are required.");
    }

    if (
      !issue ||
      typeof issue !== "object" ||
      typeof issue.title !== "string" ||
      !issue.title.trim()
    ) {
      return failure("A valid issue title is required.");
    }

    if (issue.content !== undefined && typeof issue.content !== "string") {
      return failure("Issue content must be a string.");
    }
    if (
      issue.type !== undefined &&
      !isEnumValue(issue.type, issueTypeEnum.enumValues)
    ) {
      return failure("Invalid issue type.");
    }
    if (
      issue.status !== undefined &&
      !isEnumValue(issue.status, issueStatusEnum.enumValues)
    ) {
      return failure("Invalid issue status.");
    }
    if (
      issue.priority !== undefined &&
      !isEnumValue(issue.priority, issuePriorityEnum.enumValues)
    ) {
      return failure("Invalid issue priority.");
    }
    if (
      issue.reviewers !== undefined &&
      (!Array.isArray(issue.reviewers) ||
        issue.reviewers.some(
          (reviewer) =>
            typeof reviewer !== "string" || reviewer.trim().length === 0,
        ))
    ) {
      return failure("Reviewers must be a list of user IDs.");
    }

    let deadline: Date | null | undefined;
    if (issue.deadline !== undefined) {
      if (typeof issue.deadline !== "string") {
        return failure("Issue deadline must be a valid date.");
      }

      if (issue.deadline.trim() === "") {
        deadline = null;
      } else {
        deadline = new Date(issue.deadline);
        if (Number.isNaN(deadline.getTime())) {
          return failure("Issue deadline must be a valid date.");
        }
      }
    }

    const access = await authorizeProjectMember(orgId, projectId);
    if (!access.success) {
      return failure(access.errormessage);
    }

    const data: DatabaseCreateIssueInput = {
      title: issue.title.trim(),
      ...(issue.content !== undefined && { content: issue.content }),
      ...(issue.type !== undefined && { type: issue.type }),
      ...(issue.status !== undefined && { status: issue.status }),
      ...(issue.priority !== undefined && { priority: issue.priority }),
      ...(deadline !== undefined && { deadline }),
      reviewers: issue.reviewers ?? [],
    };

    const createdIssue = await createIssue(data, projectId, access.userId);
    return {
      success: true as const,
      message: "Issue created successfully.",
      data: createdIssue,
    };
  } catch (error) {
    return handleActionError(
      "createNewIssue",
      error,
      "Unable to create the issue. Please try again.",
    );
  }
};
