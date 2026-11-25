CREATE TYPE "github_sync_status" AS ENUM('pending', 'syncing', 'processed', 'failed');--> statement-breakpoint
ALTER TABLE "github_repos" ADD COLUMN "sync_status" "github_sync_status" DEFAULT 'pending'::"github_sync_status" NOT NULL;--> statement-breakpoint
ALTER TABLE "github_repos" ADD COLUMN "trigger_run_id" text;--> statement-breakpoint
ALTER TABLE "github_repos" ADD COLUMN "last_synced_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "github_repos" ADD COLUMN "last_commit_sha" text;--> statement-breakpoint
ALTER TABLE "github_repos" ADD COLUMN "error_message" text;