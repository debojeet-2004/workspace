ALTER TABLE "project_chat_sessions" ADD COLUMN "summarized_history" text;--> statement-breakpoint
ALTER TABLE "project_chat_sessions" ADD COLUMN "last_summarized_message_index" integer;