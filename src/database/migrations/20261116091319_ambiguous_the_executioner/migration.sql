ALTER TABLE "issues" ADD COLUMN "content" text;--> statement-breakpoint
ALTER TABLE "issues" ALTER COLUMN "type" SET DEFAULT 'feature'::"issue_type";