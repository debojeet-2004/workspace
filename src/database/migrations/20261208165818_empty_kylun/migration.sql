ALTER TABLE "project_chat_sessions" ADD COLUMN "active_turn_id" uuid;--> statement-breakpoint
ALTER TABLE "project_chat_sessions" ADD COLUMN "turn_lock_expires_at" timestamp with time zone;