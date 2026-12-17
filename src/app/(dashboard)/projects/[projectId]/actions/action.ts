"use server";
import {
  assignIssueService,
  createIssueService,
  deleteIssueService,
  getAllIssuesService,
  getIssueByIdService,
  getIssueDrawerDataService,
  IssueServiceInput,
  unAssignIssueService,
  updateIssueService,
  UpdateIssueInput,
} from "@/services/issues";
import type { IssueListOptions } from "@/database/repositories/issues/repo";
import {
  createIssueCommentService,
  getIssueCommentsService,
} from "@/services/comments";
import { getProjectMembersService } from "@/services/projectmembers";
import {
  getProjectbyIdService,
  updateProjectschema,
  updateProjectService,
} from "@/services/projects";
import {
  orgProjectsTag,
  projectIssuesTag,
  projectTag,
} from "@/lib/cache-tags";
import { revalidatePath, updateTag } from "next/cache";
import { cookies } from "next/headers";

export const getProjectById = async ({
  orgId,
  projectId,
}: {
  orgId: string;
  projectId: string;
}) => {
  const project = await getProjectbyIdService({
    orgId,
    projectId,
  });
  return project;
};

export const updateProject = async ({
  orgId,
  projectId,
  data,
}: {
  orgId: string;
  projectId: string;
  data: updateProjectschema;
}) => {
  const project = await updateProjectService({
    orgId,
    projectId,
    project: data,
  });

  if (project.success) {
    updateTag(projectTag(orgId, projectId));
    updateTag(orgProjectsTag(orgId));
    revalidatePath(`/projects/${projectId}`);
    revalidatePath("/projects");
    revalidatePath("/dashboard");
  }

  return project;
};

export type issuesType = {
  id: string;
  title: string;
  content?: string | null;
  status: "cancled" | "todo" | "in_progress" | "review" | "completed";
  type: "bug" | "feature" | "improvement";
  priority: "low" | "medium" | "high" | "urgent";
  deadline: string | null;
  createdBy: string | null;
  userAvator: string | null;
};

export const getAllIssues = async ({
  orgId,
  projectId,
  ...options
}: {
  orgId: string;
  projectId: string;
} & IssueListOptions) => {
  return await getAllIssuesService({
    orgId,
    projectId,
    ...options,
  });
};

export const getIssueById = async ({
  orgId,
  projectId,
  issueId,
}: {
  orgId: string;
  projectId: string;
  issueId: string;
}) => {
  return await getIssueByIdService({ orgId, projectId, issueId });
};

export const getIssueDrawerData = async ({
  orgId,
  projectId,
  issueId,
  includeMembers = false,
}: {
  orgId: string;
  projectId: string;
  issueId: string;
  includeMembers?: boolean;
}) => {
  return await getIssueDrawerDataService({
    orgId,
    projectId,
    issueId,
    includeMembers,
  });
};

export const updateIssue = async ({
  orgId,
  projectId,
  issueId,
  issue,
}: {
  orgId: string;
  projectId: string;
  issueId: string;
  issue: UpdateIssueInput;
}) => {
  const updatedIssue = await updateIssueService({
    orgId,
    projectId,
    issueId,
    issue,
  });

  if (updatedIssue.success) {
    updateTag(projectIssuesTag(orgId, projectId));
    revalidatePath(`/projects/${projectId}/issues`);
    revalidatePath(`/projects/${projectId}`);
  }

  return updatedIssue;
};

export const getAssignableProjectMembers = async ({
  orgId,
  projectId,
}: {
  orgId: string;
  projectId: string;
}) => {
  const response = await getProjectMembersService({ orgId, projectId });
  if (!response.success) return response;

  return {
    ...response,
    data: response.data.filter(
      (
        member,
      ): member is typeof member & {
        role: "developer" | "project_manager";
      } => member.role === "developer" || member.role === "project_manager",
    ),
  };
};

export const assignIssueToMember = async ({
  orgId,
  projectId,
  issueId,
  assigneeId,
}: {
  orgId: string;
  projectId: string;
  issueId: string;
  assigneeId: string;
}) => {
  const response = await assignIssueService({
    orgId,
    projectId,
    issueId,
    assigneeId,
  });

  if (response.success) {
    updateTag(projectIssuesTag(orgId, projectId));
    revalidatePath(`/projects/${projectId}/issues`);
    revalidatePath(`/projects/${projectId}`);
  }
  return response;
};

export const unassignIssueFromMember = async ({
  orgId,
  projectId,
  issueId,
  assigneeId,
}: {
  orgId: string;
  projectId: string;
  issueId: string;
  assigneeId: string;
}) => {
  const response = await unAssignIssueService({
    orgId,
    projectId,
    issueId,
    assigneeId,
  });

  if (response.success) {
    updateTag(projectIssuesTag(orgId, projectId));
    revalidatePath(`/projects/${projectId}/issues`);
    revalidatePath(`/projects/${projectId}`);
  }
  return response;
};

export const deleteIssue = async ({
  orgId,
  projectId,
  issueId,
}: {
  orgId: string;
  projectId: string;
  issueId: string;
}) => {
  const response = await deleteIssueService({ orgId, projectId, issueId });

  if (response.success) {
    updateTag(projectIssuesTag(orgId, projectId));
    revalidatePath(`/projects/${projectId}/issues`);
    revalidatePath(`/projects/${projectId}`);
  }
  return response;
};

export const getIssueComments = async ({
  orgId,
  projectId,
  issueId,
}: {
  orgId: string;
  projectId: string;
  issueId: string;
}) => getIssueCommentsService({ orgId, projectId, issueId });

export const addIssueComment = async ({
  orgId,
  projectId,
  issueId,
  content,
}: {
  orgId: string;
  projectId: string;
  issueId: string;
  content: string;
}) =>
  createIssueCommentService({
    orgId,
    projectId,
    issueId,
    content,
  });

export const createIssue = async ({
  orgId,
  projectId,
  issue,
  revalidate,
}: {
  orgId: string;
  projectId: string;
  issue: IssueServiceInput;
  revalidate: string;
}) => {
  const newIssue = await createIssueService({
    orgId,
    projectId,
    issue,
  });

  if (newIssue.success) {
    updateTag(projectIssuesTag(orgId, projectId));
    if (revalidate === "project" || revalidate === "issues") {
      revalidatePath(`/projects/${projectId}`);
      revalidatePath(`/projects/${projectId}/issues`);
    }
  }
  return newIssue;
};

export type UploadedDocument = {
  id: string;
  fileName: string;
  status: "pending" | "processing" | "processed" | "failed";
  currentStep:
    | "completed"
    | "parsing"
    | "chunking"
    | "embedding"
    | "pending"
    | "failed"
    | "uploading"
    | "uploaded";
  uploadedBy: string | null;
  updatedAt: string;
};

export type UploadedDocumentsResponse = {
  success: boolean;
  data: UploadedDocument[];
  message?: string;
  meta?: {
    page: string;
    limit: string;
    hasMore: boolean;
  };
};

export const getUploadedDocuments = async ({
  orgId,
  projectId,
}: {
  orgId: string;
  projectId: string;
}): Promise<UploadedDocumentsResponse> => {
  try {
    const cookieStore = await cookies();

    const response = await fetch(
      `${process.env.BACKEND_URL}/api/orgs/${orgId}/projects/${projectId}/documents`,
      {
        method: "GET",
        headers: {
          Cookie: cookieStore.toString(),
        },
        cache: "no-store",
      },
    );
    if (!response.ok) {
      throw new Error(`Failed to fetch Documents: ${response.status}`);
    }
    const res: UploadedDocumentsResponse = await response.json();

    if (!res.success) {
      throw new Error(res.message || "Could not fetch documents.");
    }
    if (!Array.isArray(res.data)) {
      throw new Error("The documents API returned an invalid data list.");
    }

    return res;
  } catch (error) {
    console.error("getUploadedDocuments error:", error);
    throw error;
  }
};
