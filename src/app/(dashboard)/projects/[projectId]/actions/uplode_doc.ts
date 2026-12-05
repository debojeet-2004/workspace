"use server";

import { getSignedUrlService, markDocUploadedService } from "@/services/documents";
import { failure } from "@/services/utility";
import { cookies } from "next/headers";

type SignedUrlResponse = {
  success: boolean;
  message?: string;
  data?: {
    documentId: string;
    signedUrl: string;
    finalFilename: string;
  };
};

type CompleteUploadResponse = {
  success: boolean;
  message?: string;
};

export async function getDocumentUploadUrl({
  orgId,
  projectId,
  filename,
  filetype,
}: {
  orgId: string;
  projectId: string;
  filename: string;
  filetype: string;
}) {
  if (
    !filename.toLowerCase().endsWith(".pdf") ||
    filetype.toLowerCase() !== "application/pdf"
  ) {
    throw new Error("Only PDF files are allowed.");
  }

  const cookieStore = await cookies();
  const response = await fetch(
    `${process.env.BACKEND_URL}/api/orgs/${orgId}/projects/${projectId}/documents/get_signed_url`,
    {
      method: "POST",
      headers: {
        Cookie: cookieStore.toString(),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ filename, filetype }),
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error(`Could not prepare document upload (${response.status}).`);
  }

  const result: SignedUrlResponse = await response.json();
  if (!result.success || !result.data?.documentId || !result.data.signedUrl) {
    throw new Error(result.message || "The upload URL could not be created.");
  }

  return result.data;
}

export async function completeDocumentUpload({
  orgId,
  projectId,
  documentId,
}: {
  orgId: string;
  projectId: string;
  documentId: string;
}) {
  const cookieStore = await cookies();
  const response = await fetch(
    `${process.env.BACKEND_URL}/api/orgs/${orgId}/projects/${projectId}/documents/${documentId}/uploaded`,
    {
      method: "PATCH",
      headers: {
        Cookie: cookieStore.toString(),
      },
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error(`Could not confirm document upload (${response.status}).`);
  }

  const result: CompleteUploadResponse = await response.json();
  if (!result.success) {
    throw new Error(
      result.message || "The document upload could not be confirmed.",
    );
  }

  return result;
}





export async function getDocumentUploadUri({
  orgId,
  projectId,
  filename,
  filetype,
  file
}: {
  orgId: string;
  projectId: string;
  filename: string;
  filetype: string;
  file: File;
}) {
  const res = await getSignedUrlService({
    orgId,
    projectId,
    fileName: filename,
    fileType: filetype
  })

  if (!res.success) return failure("Could't get the Signed Url")

  const uplodeRes = await fetch(res.data.url, {
    method: "PUT",
    headers: {
      "Content-Type": filetype,
    },
    body: file,
    credentials: "omit",
  })
  if (!uplodeRes.ok) {
    throw new Error(
      `Could not upload file to storage (${uplodeRes.status}).`,
    );
  }

  const completion = await markDocUploadedService({
    orgId,
    projectId,
    documentId: res.data.docId,
  });


}