ALTER TABLE "project_members" DROP CONSTRAINT "project_members_project_id_projects_id_fkey";--> statement-breakpoint
ALTER TABLE "project_members" DROP CONSTRAINT "project_members_user_id_users_id_fkey";--> statement-breakpoint
ALTER TABLE "projects" DROP CONSTRAINT "projects_slug_key";--> statement-breakpoint
ALTER TABLE "project_members" ADD COLUMN "org_id" uuid NOT NULL;--> statement-breakpoint
ALTER TABLE "documents" ALTER COLUMN "processing_status" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "documents" ALTER COLUMN "processing_status" DROP DEFAULT;--> statement-breakpoint
DROP TYPE "document_processing_status";--> statement-breakpoint
CREATE TYPE "document_processing_status" AS ENUM('pending', 'uploading', 'uploaded', 'failed');--> statement-breakpoint
ALTER TABLE "documents" ALTER COLUMN "processing_status" SET DATA TYPE "document_processing_status" USING "processing_status"::"document_processing_status";--> statement-breakpoint
ALTER TABLE "documents" ALTER COLUMN "processing_status" SET DEFAULT 'pending'::"document_processing_status";--> statement-breakpoint
ALTER TABLE "issues" ALTER COLUMN "created_by" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "documents" ALTER COLUMN "uploaded_by" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "projects" ADD CONSTRAINT "projects_org_slug_unique" UNIQUE("org_id","slug");--> statement-breakpoint
ALTER TABLE "projects" ADD CONSTRAINT "projects_id_org_unique" UNIQUE("id","org_id");--> statement-breakpoint
CREATE INDEX "project_members_user_idx" ON "project_members" ("user_id");--> statement-breakpoint
ALTER TABLE "session" ADD CONSTRAINT "session_active_organization_id_organizations_id_fkey" FOREIGN KEY ("active_organization_id") REFERENCES "organizations"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "project_members" ADD CONSTRAINT "project_members_project_fk" FOREIGN KEY ("project_id","org_id") REFERENCES "projects"("id","org_id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "project_members" ADD CONSTRAINT "project_members_member_fk" FOREIGN KEY ("org_id","user_id") REFERENCES "members"("organization_id","user_id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "issues" DROP CONSTRAINT "issues_created_by_users_id_fkey", ADD CONSTRAINT "issues_created_by_users_id_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "documents" DROP CONSTRAINT "documents_project_id_projects_id_fkey", ADD CONSTRAINT "documents_project_id_projects_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "documents" DROP CONSTRAINT "documents_uploaded_by_users_id_fkey", ADD CONSTRAINT "documents_uploaded_by_users_id_fkey" FOREIGN KEY ("uploaded_by") REFERENCES "users"("id") ON DELETE SET NULL;