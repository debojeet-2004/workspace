CREATE TABLE "project_repos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"project_id" uuid NOT NULL,
	"linked_by" uuid NOT NULL,
	"github_repo_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "project_repo_unique" UNIQUE("project_id","github_repo_id")
);
--> statement-breakpoint
CREATE TABLE "org_installations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"org_id" uuid NOT NULL,
	"installation_ref_id" uuid NOT NULL,
	"linked_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "org_installation_unique" UNIQUE("org_id","installation_ref_id")
);
--> statement-breakpoint
ALTER TABLE "github_repos" DROP CONSTRAINT "github_repos_project_id_projects_id_fkey";--> statement-breakpoint
ALTER TABLE "github_installations" DROP CONSTRAINT "github_installations_org_id_organizations_id_fkey";--> statement-breakpoint
ALTER TABLE "github_repos" DROP CONSTRAINT "github_project_repo_unique";--> statement-breakpoint
DROP INDEX "github_repo_project_idx";--> statement-breakpoint
ALTER TABLE "github_repos" DROP COLUMN "project_id";--> statement-breakpoint
ALTER TABLE "github_repos" DROP COLUMN "last_synced_at";--> statement-breakpoint
ALTER TABLE "github_repos" DROP COLUMN "sync_status";--> statement-breakpoint
ALTER TABLE "github_repos" DROP COLUMN "last_commit_sha";--> statement-breakpoint
ALTER TABLE "github_repos" DROP COLUMN "trigger_run_id";--> statement-breakpoint
ALTER TABLE "github_repos" DROP COLUMN "error_message";--> statement-breakpoint
ALTER TABLE "github_repos" DROP COLUMN "deleted_at";--> statement-breakpoint
ALTER TABLE "github_installations" DROP COLUMN "org_id";--> statement-breakpoint
ALTER TABLE "github_installations" ALTER COLUMN "installation_id" SET DATA TYPE integer USING "installation_id"::integer;--> statement-breakpoint
ALTER TABLE "github_installations" ALTER COLUMN "account_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "github_installations" ALTER COLUMN "created_at" SET DATA TYPE timestamp with time zone USING "created_at"::timestamp with time zone;--> statement-breakpoint
ALTER TABLE "github_installations" ALTER COLUMN "updated_at" SET DATA TYPE timestamp with time zone USING "updated_at"::timestamp with time zone;--> statement-breakpoint
ALTER TABLE "github_repos" ADD CONSTRAINT "org_installation_repo_unique" UNIQUE("org_id","installation_ref_id","github_repository_id");--> statement-breakpoint
CREATE INDEX "project_repo_project_idx" ON "project_repos" ("project_id");--> statement-breakpoint
ALTER TABLE "project_repos" ADD CONSTRAINT "project_repos_project_id_projects_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "project_repos" ADD CONSTRAINT "project_repos_linked_by_users_id_fkey" FOREIGN KEY ("linked_by") REFERENCES "users"("id");--> statement-breakpoint
ALTER TABLE "project_repos" ADD CONSTRAINT "project_repos_github_repo_id_github_repos_id_fkey" FOREIGN KEY ("github_repo_id") REFERENCES "github_repos"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "org_installations" ADD CONSTRAINT "org_installations_org_id_organizations_id_fkey" FOREIGN KEY ("org_id") REFERENCES "organizations"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "org_installations" ADD CONSTRAINT "org_installations_gKtxic82UBOt_fkey" FOREIGN KEY ("installation_ref_id") REFERENCES "github_installations"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "org_installations" ADD CONSTRAINT "org_installations_linked_by_users_id_fkey" FOREIGN KEY ("linked_by") REFERENCES "users"("id");--> statement-breakpoint
DROP TYPE "github_sync_status";