CREATE INDEX "issue_comments_issue_created_idx" ON "issue_comments" ("issue_id","created_at");--> statement-breakpoint
CREATE INDEX "issues_project_created_idx" ON "issues" ("project_id","created_at");--> statement-breakpoint
CREATE INDEX "issues_project_status_idx" ON "issues" ("project_id","status");--> statement-breakpoint
CREATE INDEX "documents_project_org_created_idx" ON "documents" ("project_id","org_id","created_at");