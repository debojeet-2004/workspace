CREATE TYPE "source_type" AS ENUM('document', 'github');--> statement-breakpoint
CREATE TABLE "github_repos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"org_id" uuid NOT NULL,
	"project_id" uuid NOT NULL,
	"repo_owner" text NOT NULL,
	"repo_name" text NOT NULL,
	"full_name" text NOT NULL,
	"installation_id" text NOT NULL,
	"access_token" text,
	"webhook_secret" text,
	"default_branch" text DEFAULT 'main',
	"last_synced_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "github_repos_project_repo_unique" UNIQUE("project_id","repo_owner","repo_name")
);
--> statement-breakpoint
CREATE TABLE "kb_chunks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"project_id" uuid NOT NULL,
	"source_type" "source_type",
	"document_id" uuid,
	"repo_id" uuid,
	"chunk_idx" integer NOT NULL,
	"content" text NOT NULL,
	"embedding" vector(768) NOT NULL,
	"metadata" jsonb,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "knowledge_document_chunk_unique" UNIQUE("document_id","chunk_idx"),
	CONSTRAINT "knowledge_repo_chunk_unique" UNIQUE("repo_id","chunk_idx"),
	CONSTRAINT "kb_source_check" CHECK (
        (
          "source_type" = 'document'
          AND "document_id" IS NOT NULL
          AND "repo_id" IS NULL
        )
        OR
        (
          "source_type" = 'github'
          AND "repo_id" IS NOT NULL
          AND "document_id" IS NULL
        )
      )
);
--> statement-breakpoint
CREATE INDEX "knowledge_project_idx" ON "kb_chunks" ("project_id");--> statement-breakpoint
ALTER TABLE "github_repos" ADD CONSTRAINT "github_repos_project_fk" FOREIGN KEY ("project_id","org_id") REFERENCES "projects"("id","org_id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "github_repos" ADD CONSTRAINT "github_repos_org_fk" FOREIGN KEY ("org_id") REFERENCES "organizations"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "kb_chunks" ADD CONSTRAINT "kb_chunks_project_id_projects_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "kb_chunks" ADD CONSTRAINT "kb_chunks_document_id_documents_id_fkey" FOREIGN KEY ("document_id") REFERENCES "documents"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "kb_chunks" ADD CONSTRAINT "kb_chunks_repo_id_github_repos_id_fkey" FOREIGN KEY ("repo_id") REFERENCES "github_repos"("id") ON DELETE CASCADE;