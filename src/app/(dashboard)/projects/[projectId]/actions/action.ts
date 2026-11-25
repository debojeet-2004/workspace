"use server";
import { cookies } from "next/headers";


export type projectType = {
    id: string;
    orgId: string;
    name: string;
    slug: string;
    description: string | null;
    status: "planning" | "active" | "completed" | "on_hold" | "cancelled";
    createdBy: string;
    role: "project_manager" | "developer" | "viewer";
    isCreator: boolean;

    updatedAt: Date;
    createdAt: Date;
}


export type projectResponse = {
    success: boolean;
    message?: string;
    data: projectType;
};


export const getProjectById = async ({ orgId, projectId }: { orgId: string, projectId: string }): Promise<projectResponse> => {
    try {
        const cookieStore = await cookies();

        const response = await fetch(
            `${process.env.BACKEND_URL}/api/orgs/${orgId}/projects/${projectId}`,
            {
                method: "GET",
                headers: {
                    Cookie: cookieStore.toString(),
                },
                cache: "no-store",
            }
        )

        if (!response.ok) {
            throw new Error(`Failed to fetch project: ${response.status}`);
        }
        const res: projectResponse = await response.json()

        if (!res.success || !res.data) {
            throw new Error(res.message || "The project could not be found.");
        }

        return res;
    } catch (error) {
        console.error("getProjectBy Id error:", error);
        throw error;
    }
}


export type issuesType = {
    id: string;
    title: string;
    content?: string | null;
    status: "cancled" | "todo" | "in_progress" | "review" | "completed";
    type: "bug" | "feature" | "improvement";
    priority: "low" | "medium" | "high" | "urgent";
    deadline?: string | null;
};


export type issuesResponse = {
    success: boolean;
    message?: string;
    data: issuesType[];
    meta?: {
        page: number;
        limit: number;
        hasMore: boolean;
    };
};


export const getAllIssues = async ({ orgId, projectId }: { orgId: string, projectId: string }): Promise<issuesResponse> => {
    try {
        const cookieStore = await cookies();

        const response = await fetch(
            `${process.env.BACKEND_URL}/api/orgs/${orgId}/projects/${projectId}/issues`,
            {
                method: "GET",
                headers: {
                    Cookie: cookieStore.toString(),
                },
                cache: "no-store",
            }
        )

        if (!response.ok) {
            throw new Error(`Failed to fetch issues: ${response.status}`);
        }
        const res: issuesResponse = await response.json()

        if (!res.success) {
            throw new Error(res.message || "Could not fetch project issues.");
        }

        if (!Array.isArray(res.data)) {
            throw new Error("The issues API returned an invalid data list.");
        }

        return res;
    } catch (error) {
        console.error("getAllIssues error:", error);
        throw error;
    }
}

export type CreateIssueInput = {
    title: string;
    content?: string;
    type?: issuesType["type"];
    status?: issuesType["status"];
    priority?: issuesType["priority"];
    deadline?: string;
    reviewers?: string[];
};

type CreateIssueResponse = {
    success: boolean;
    message?: string;
};

export const createIssue = async ({
    orgId,
    projectId,
    issue,
}: {
    orgId: string;
    projectId: string;
    issue: CreateIssueInput;
}): Promise<{ success: true; message?: string }> => {
    try {
        const cookieStore = await cookies();
        const response = await fetch(
            `${process.env.BACKEND_URL}/api/orgs/${orgId}/projects/${projectId}/issues`,
            {
                method: "POST",
                headers: {
                    Cookie: cookieStore.toString(),
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(issue),
                cache: "no-store",
            },
        );

        if (!response.ok) {
            throw new Error(`Failed to create issue: ${response.status}`);
        }

        const result: CreateIssueResponse = await response.json();
        if (!result.success) {
            throw new Error(result.message || "The issue could not be created.");
        }

        return { success: true, message: result.message };
    } catch (error) {
        console.error("createIssue error:", error);
        throw error;
    }
};


export type UploadedDocument = {
    id: string;
    fileName: string;
    status: "pending" | "processing" | "processed" | "failed";
    currentStep: "completed" | "parsing" | "chunking" | "embedding" | "pending" | "failed" | "uploading" | "uploaded";
    uploadedBy: string | null;
    updatedAt: string;
}

export type UploadedDocumentsResponse = {
    success: boolean,
    data: UploadedDocument[],
    message?: string
    meta?: {
        page: string,
        limit: string,
        hasMore: boolean
    }
}

export const getUploadedDocuments = async ({ orgId, projectId }: { orgId: string, projectId: string }): Promise<UploadedDocumentsResponse> => {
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
            }
        )
        if (!response.ok) {
            throw new Error(`Failed to fetch Documents: ${response.status}`);
        }
        const res: UploadedDocumentsResponse = await response.json()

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
}