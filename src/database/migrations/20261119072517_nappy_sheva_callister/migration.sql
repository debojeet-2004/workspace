CREATE TYPE "github_sync_status" AS ENUM('pending', 'syncing', 'processed', 'failed');--> statement-breakpoint
CREATE TABLE "github_installations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"org_id" uuid NOT NULL,
	"installation_id" text NOT NULL CONSTRAINT "github_installation_id_unique" UNIQUE,
	"account_id" text,
	"account_login" text NOT NULL,
	"account_type" text NOT NULL,
	"permissions" jsonb,
	"suspended_at" timestamp with time zone,
	"uninstalled_at" timestamp with time zone,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "github_repos" DROP CONSTRAINT "github_repos_project_fk";--> statement-breakpoint
ALTER TABLE "github_repos" DROP CONSTRAINT "github_repos_project_repo_unique";--> statement-breakpoint
ALTER TABLE "github_repos" RENAME CONSTRAINT "github_repos_org_fk" TO "github_repos_org_id_organizations_id_fkey";--> statement-breakpoint
ALTER TABLE "github_repos" ADD COLUMN "installation_ref_id" uuid NOT NULL;--> statement-breakpoint
ALTER TABLE "github_repos" ADD COLUMN "github_repository_id" text NOT NULL;--> statement-breakpoint
ALTER TABLE "github_repos" ADD COLUMN "is_private" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "github_repos" ADD COLUMN "sync_status" "github_sync_status" DEFAULT 'pending'::"github_sync_status" NOT NULL;--> statement-breakpoint
ALTER TABLE "github_repos" ADD COLUMN "last_commit_sha" text;--> statement-breakpoint
ALTER TABLE "github_repos" ADD COLUMN "trigger_run_id" text;--> statement-breakpoint
ALTER TABLE "github_repos" ADD COLUMN "error_message" text;--> statement-breakpoint
ALTER TABLE "github_repos" ADD COLUMN "deleted_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "github_repos" DROP COLUMN "installation_id";--> statement-breakpoint
ALTER TABLE "github_repos" DROP COLUMN "access_token";--> statement-breakpoint
ALTER TABLE "github_repos" DROP COLUMN "webhook_secret";--> statement-breakpoint
ALTER TABLE "github_repos" ALTER COLUMN "last_synced_at" SET DATA TYPE timestamp with time zone USING "last_synced_at"::timestamp with time zone;--> statement-breakpoint
ALTER TABLE "github_repos" ALTER COLUMN "created_at" SET DATA TYPE timestamp with time zone USING "created_at"::timestamp with time zone;--> statement-breakpoint
ALTER TABLE "github_repos" ALTER COLUMN "updated_at" SET DATA TYPE timestamp with time zone USING "updated_at"::timestamp with time zone;--> statement-breakpoint
ALTER TABLE "github_repos" ADD CONSTRAINT "github_project_repo_unique" UNIQUE("project_id","github_repository_id");--> statement-breakpoint
CREATE INDEX "github_repo_project_idx" ON "github_repos" ("project_id");--> statement-breakpoint
CREATE INDEX "github_repo_org_idx" ON "github_repos" ("org_id");--> statement-breakpoint
CREATE INDEX "github_repo_installation_idx" ON "github_repos" ("installation_ref_id");--> statement-breakpoint
ALTER TABLE "github_repos" ADD CONSTRAINT "github_repos_project_id_projects_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "github_repos" ADD CONSTRAINT "github_repos_installation_ref_id_github_installations_id_fkey" FOREIGN KEY ("installation_ref_id") REFERENCES "github_installations"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "github_installations" ADD CONSTRAINT "github_installations_org_id_organizations_id_fkey" FOREIGN KEY ("org_id") REFERENCES "organizations"("id") ON DELETE CASCADE;