import { getIssueidById } from "@/database/repositories/issues/repo";
import {
  createIssueComment,
  deleteIssueComment,
  getIssueComments,
  updateIssueComment,
} from "@/database/repositories/issueComments/repo";
import { authorize } from "./authorization";
import { failure, handleActionError, isUuid, success } from "./utility";

const validateIssue = async (
  orgId: string,
  projectId: string,
  issueId: string,
) => {
  const issue = await getIssueidById(orgId, projectId, issueId);
  if (!issue) return null;
  return issue;
};

export const getIssueCommentsService = async (input: {
  orgId: string;
  projectId: string;
  issueId: string;
}) => {
  try {
    if (!isUuid(input.issueId)) return failure("Invalid issue ID.");

    const access = await authorize("issue.comment", {
      orgId: input.orgId,
      projectId: input.projectId,
    });
    if (!access.success) return failure(access.errormessage);

    const issue = await validateIssue(
      input.orgId,
      input.projectId,
      input.issueId,
    );
    if (!issue) return failure("Issue not found.");

    const comments = await getIssueComments(input.issueId);
    return success(comments);
  } catch (error) {
    return handleActionError(
      "getIssueCommentsService",
      error,
      "Unable to load comments. Please try again.",
    );
  }
};

export const createIssueCommentService = async (input: {
  orgId: string;
  projectId: string;
  issueId: string;
  content: string;
}) => {
  try {
    if (!isUuid(input.issueId)) return failure("Invalid issue ID.");
    if (!input.content?.trim()) return failure("Comment content is required.");

    const access = await authorize("issue.comment", {
      orgId: input.orgId,
      projectId: input.projectId,
    });
    if (!access.success) return failure(access.errormessage);

    const issue = await validateIssue(
      input.orgId,
      input.projectId,
      input.issueId,
    );
    if (!issue) return failure("Issue not found.");

    const comment = await createIssueComment(
      input.issueId,
      access.data.userId,
      input.content.trim(),
    );
    if (!comment) return failure("Unable to create comment.");

    return success(comment);
  } catch (error) {
    return handleActionError(
      "createIssueCommentService",
      error,
      "Unable to create comment. Please try again.",
    );
  }
};

export const updateCommentService = async (input: {
  orgId: string;
  projectId: string;
  issueId: string;
  commentId: string;
  content: string;
}) => {
  try {
    if (!isUuid(input.issueId)) return failure("Invalid issue ID.");
    if (!isUuid(input.commentId)) return failure("Invalid comment ID.");
    if (!input.content?.trim()) return failure("Comment content is required.");

    const access = await authorize("issue.comment", {
      orgId: input.orgId,
      projectId: input.projectId,
    });
    if (!access.success) return failure(access.errormessage);

    const issue = await validateIssue(
      input.orgId,
      input.projectId,
      input.issueId,
    );
    if (!issue) return failure("Issue not found.");

    const updated = await updateIssueComment(
      input.commentId,
      access.data.userId,
      input.content.trim(),
    );
    if (!updated)
      return failure("Comment not found or you are not the author.");

    return success(updated);
  } catch (error) {
    return handleActionError(
      "updateCommentService",
      error,
      "Unable to update comment. Please try again.",
    );
  }
};

export const deleteCommentService = async (input: {
  orgId: string;
  projectId: string;
  issueId: string;
  commentId: string;
}) => {
  try {
    if (!isUuid(input.issueId)) return failure("Invalid issue ID.");
    if (!isUuid(input.commentId)) return failure("Invalid comment ID.");

    const access = await authorize("issue.comment", {
      orgId: input.orgId,
      projectId: input.projectId,
    });
    if (!access.success) return failure(access.errormessage);

    const issue = await validateIssue(
      input.orgId,
      input.projectId,
      input.issueId,
    );
    if (!issue) return failure("Issue not found.");

    const deleted = await deleteIssueComment(input.issueId, input.commentId);
    if (!deleted) return failure("Comment not found.");

    return success({ commentId: deleted.id });
  } catch (error) {
    return handleActionError(
      "deleteCommentService",
      error,
      "Unable to delete comment. Please try again.",
    );
  }
};
