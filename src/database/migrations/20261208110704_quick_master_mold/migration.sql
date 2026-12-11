CREATE TYPE "project_chat_message_role" AS ENUM('user', 'assistant');--> statement-breakpoint
CREATE TABLE "project_chat_messages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"session_id" uuid NOT NULL,
	"role" "project_chat_message_role" NOT NULL,
	"content" text NOT NULL,
	"message_index" integer NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "project_chat_messages_session_index_unique" UNIQUE("session_id","message_index")
);
--> statement-breakpoint
CREATE TABLE "project_chat_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"org_id" uuid NOT NULL,
	"project_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"title" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "project_chat_sessions_owner_idx" ON "project_chat_sessions" ("project_id","user_id","updated_at");--> statement-breakpoint
ALTER TABLE "project_chat_messages" ADD CONSTRAINT "project_chat_messages_session_id_project_chat_sessions_id_fkey" FOREIGN KEY ("session_id") REFERENCES "project_chat_sessions"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "project_chat_sessions" ADD CONSTRAINT "project_chat_sessions_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "project_chat_sessions" ADD CONSTRAINT "project_chat_sessions_project_fk" FOREIGN KEY ("project_id","org_id") REFERENCES "projects"("id","org_id") ON DELETE CASCADE;