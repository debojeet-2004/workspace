import { HeadObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { authorize } from "./authorization";
import { handleActionError, failure, success } from "./utility";
import { getProjectIdById } from "@/database/repositories/projects/repo";
import { organizations, projects } from "@/database/schema";
import { db } from "@/database/drizzle";
import { eq } from "drizzle-orm";
import { getSignedUrl as getSignedUrlFromAws } from "@aws-sdk/s3-request-presigner";
import { createDocument, deleteDocument, getDocumentById, getDocuments, updateDocumentStatus } from "@/database/repositories/documents/repo";
import { processDocumentWorkflow } from "@/triggers/process_doc";


const BUCKET = process.env.S3_BUCKET_NAME;

const s3Client = new S3Client({
    region: process.env.AWS_REGION ?? "ap-southeast-2",
});



/**
 * Builds an S3 object key from the original filename, userId, a short UUID, and date.
 * Format: ${nameWithoutExt}_${userId}_${shortUuid}_${YYYY-MM-DD}${ext}
 */
const buildS3Key = (filename: string, userId: string): string => {
    const date = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
    const shortUuid = crypto.randomUUID().slice(0, 8);

    const lastDot = filename.lastIndexOf(".");
    const nameWithoutExt = lastDot === -1 ? filename : filename.slice(0, lastDot);
    const ext = lastDot === -1 ? "" : filename.slice(lastDot);

    return `${nameWithoutExt}_${userId}_${shortUuid}_${date}${ext}`;
};

type S3ObjectInfo = {
    exists: boolean;
    size?: number;
    contentType?: string;
    lastModified?: Date;
    etag?: string;
};

export const getSignedUrlService = async (input: {
    orgId: string;
    projectId: string;
    fileName: string;
    fileType: string;
}) => {
    try {
        if (
            !input.fileName.toLowerCase().endsWith(".pdf") ||
            input.fileType.toLowerCase() !== "application/pdf"
        ) return failure("Only PDF files are allowed.");

        const access = await authorize("document.upload", {
            orgId: input.orgId,
            projectId: input.projectId,
        })
        if (!access.success) return failure(access.errormessage);
        let userId = access.data.userId;

        if (!BUCKET) return failure("S3_BUCKET_NAME is not configured");

        // Verify project exists in this org and is not soft-deleted.
        const isProject = await getProjectIdById(
            input.projectId,
            input.orgId,
            userId
        )
        if (!isProject) return failure("Project Not Found")

        const [orgSlug] = await db.
            select({ slug: organizations.slug })
            .from(organizations)
            .where(
                eq(organizations.id, input.orgId)
            )
            .limit(1);

        const [projectSlug] = await db
            .select({ slug: projects.slug })
            .from(projects)
            .where(eq(projects.id, input.projectId))
            .limit(1);

        const finalFilename = buildS3Key(input.fileName, userId);
        const storagePath = `${orgSlug}/${projectSlug}/${finalFilename}`;


        // Create the presigned PUT URL (expires in 1 hour).
        const command = new PutObjectCommand({
            Bucket: BUCKET,
            Key: storagePath,
            ContentType: input.fileType,
        });

        const signedUrl = await getSignedUrlFromAws(s3Client, command, {
            expiresIn: 3600,
        });

        const document = await createDocument({
            orgId: input.orgId,
            projectId: input.projectId,
            uploadedBy: userId,
            fileName: finalFilename,
            fileType: input.fileType,
            storagePath,
            status: "processing",
            currentStep: "uploading",
        });
        if (!document) return failure("Could't create the Document")

        return success({
            docId: document.id,
            url: signedUrl,
            filename: finalFilename,
            path: storagePath,
        })

    } catch (error) {
        return handleActionError(
            "getSignedUrl",
            error,
            "Unable to upload Document. Please try again.",
        );
    }
}

/**
 * Verify the file actually exists in S3 before trusting the frontend.
 * HeadObject throws on a missing key — translate that into `exists: false`
 * so callers can abort explicitly instead of falling into a generic 500.
 */
export const verifyS3Object = async (
    storagePath: string,
) => {
    if (!BUCKET) return failure("S3_BUCKET_NAME is not configured");

    try {
        const command = new HeadObjectCommand({ Bucket: BUCKET, Key: storagePath });
        const result = await s3Client.send(command);

        return success({
            exists: true,
            size: result.ContentLength,
            contentType: result.ContentType,
            lastModified: result.LastModified,
            etag: result.ETag,
        } satisfies S3ObjectInfo);
    } catch (error) {
        const s3Error = error as {
            name?: string;
            $metadata?: { httpStatusCode?: number };
        };

        const isMissing =
            s3Error.$metadata?.httpStatusCode === 404 ||
            s3Error.name === "NotFound" ||
            s3Error.name === "NoSuchKey";

        if (isMissing) return success({ exists: false } satisfies S3ObjectInfo);

        return handleActionError(
            "verifyS3Object",
            error,
            "Unable to verify the uploaded file in storage. Please try again.",
        );
    }
};



export const uploadDocumentToS3Service = async (input: {
    signedUrl: string;
    file: File;
    fileType: string;
}) => {
    try {
        const response = await fetch(input.signedUrl, {
            method: "PUT",
            headers: {
                "Content-Type": input.fileType,
            },
            body: input.file,
            credentials: "omit",
        });

        if (!response.ok) {
            return failure(
                `Could not upload file to storage (${response.status}).`,
            );
        }

        return success(true);

    } catch (error) {
        return handleActionError(
            "uploadDocumentToS3",
            error,
            "Unable to upload file to storage.",
        );
    }
};




/**
 * Mark a document as uploaded after the frontend completes its PUT to S3.
 *
 * Order matters:
 *   1. read the document (the only trusted source of the S3 key)
 *   2. confirm the object is really in S3 — abort before any write if it isn't
 *   3. trigger the processing workflow (we need its run id for step 4)
 *   4. persist the uploaded state + S3 size + trigger id in a single update
 *
 * Only two DB round-trips: one SELECT and one UPDATE.
 */
export const markDocUploadedService = async (input: {
    orgId: string;
    projectId: string;
    documentId: string
}) => {
    try {
        const access = await authorize("document.upload", {
            orgId: input.orgId,
            projectId: input.projectId,
        })
        if (!access.success) return failure(access.errormessage);

        const doc = await getDocumentById(
            input.documentId,
            input.orgId,
            input.projectId,
        );
        if (!doc) return failure("Document not found");

        const { storagePath, fileType } = doc;
        if (!storagePath) return failure("Document storage path not found");

        const s3Info = await verifyS3Object(storagePath);
        if (!s3Info.success) return s3Info;
        if (!s3Info.data.exists)
            return failure("Upload not found in storage. Complete the file upload before marking it uploaded.");

        // 3. Only after S3 confirms we trigger the background tasks.
        const task = await processDocumentWorkflow.trigger({
            documentId: input.documentId,
            orgId: input.orgId,
            projectId: input.projectId,
            storagePath,
            fileType,
        });

        // 4. Persist the outcome of steps 2 + 3 in one update.
        const updated = await updateDocumentStatus(
            input.documentId,
            input.projectId,
            input.orgId,
            {
                status: "processing",
                currentStep: "uploaded",
                fileSize: s3Info.data.size,
                triggerId: task.id,
            },
        );

        if (!updated) return failure("Document not found");

        return success({
            document: updated,
            task: {
                id: task.id,
                publicAccessToken: task.publicAccessToken,
                taskIdentifier: task.taskIdentifier,
            },
        });

    } catch (error) {
        return handleActionError(
            "uploadDocument",
            error,
            "Unable to upload Document. Please try again.",
        );
    }
}






// /** List documents for a project. */
export const listDocuments = async (params: {
    orgId: string;
    projectId: string;
    page: number;
    limit: number;
}) => {
    return await getDocuments(params);
};


export const deleteDocumentService = async (input: {
    orgId: string,
    projectId: string,
    documentId: string
}) => {
    const access = await authorize("document.delete", {
        orgId: input.orgId,
        projectId: input.projectId,
    });
    if (!access.success) {
        return failure(access.errormessage);
    }
    const res = await deleteDocument(
        input.documentId,
        access.data.userId
    )
    if(!res) return failure("Could not Delete the Documentation")

    return success({
        docId: res.id,
        mssg:"Document Successfully Deleted"
    })
}

// /** Fetch a single document's live status / metadata. */
// export const getDocumentById = async (
//   documentId: string,
//   orgId: string,
//   projectId: string,
// ) => {
//   const document = await documentRepository.getDocStatusById(
//     documentId,
//     orgId,
//     projectId,
//   );

//   if (!document) throw new HttpError(404, "Document not found");

//   return document;
// };

// /**
//  * Generate a presigned GET URL for viewing or downloading a document.
//  * Uses GetObjectCommand so the browser can fetch the file directly from S3.
//  * - mode "preview": ResponseContentDisposition=inline (opens in browser)
//  * - mode "download": ResponseContentDisposition=attachment (triggers save)
//  */
// export const getDocumentUrl = async (
//   documentId: string,
//   orgId: string,
//   projectId: string,
//   mode: "preview" | "download",
// ): Promise<GetDocumentUrlOutput> => {
//   if (!BUCKET) {
//     throw new HttpError(500, "S3_BUCKET_NAME is not configured");
//   }

//   // Fetch the document record to verify access and get storagePath.
//   const document = await documentRepository.getDocumentById(
//     documentId,
//     orgId,
//     projectId,
//   );

//   if (!document) throw new HttpError(404, "Document not found");

//   const storagePath = document.storagePath;
//   if (!storagePath) throw new HttpError(404, "Document storage path not found");

//   const disposition = mode === "download" ? "attachment" : "inline";

//   const command = new GetObjectCommand({
//     Bucket: BUCKET,
//     Key: storagePath,
//     ResponseContentDisposition: disposition,
//   });

//   const signedUrl = await getSignedUrlFromAws(s3Client, command, {
//     expiresIn: 3600,
//   });

//   return {
//     signedUrl,
//     mode,
//   };
// };
