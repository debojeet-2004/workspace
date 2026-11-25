ALTER TABLE "documents" RENAME CONSTRAINT "documents_project_id_projects_id_fkey" TO "documents_project_fk";--> statement-breakpoint
ALTER TABLE "documents" ADD COLUMN "org_id" uuid NOT NULL;--> statement-breakpoint
ALTER TABLE "documents" ALTER COLUMN "file_size" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "documents" ALTER COLUMN "storage_path" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "documents" DROP CONSTRAINT "documents_project_fk", ADD CONSTRAINT "documents_project_fk" FOREIGN KEY ("project_id","org_id") REFERENCES "projects"("id","org_id") ON DELETE CASCADE;