CREATE TYPE "doc_step" AS ENUM('pending', 'uploading', 'uploaded', 'parsing', 'chunking', 'embedding', 'completed', 'failed');--> statement-breakpoint
ALTER TYPE "document_processing_status" RENAME TO "doc_status";--> statement-breakpoint
ALTER TABLE "documents" RENAME COLUMN "processing_status" TO "status";--> statement-breakpoint
ALTER TABLE "documents" ADD COLUMN "current_step" "doc_step" DEFAULT 'uploading'::"doc_step" NOT NULL;--> statement-breakpoint
ALTER TABLE "documents" ADD COLUMN "trigger_id" text;--> statement-breakpoint
ALTER TABLE "documents" ADD COLUMN "page_count" integer DEFAULT 0;--> statement-breakpoint
ALTER TABLE "documents" ADD COLUMN "chunk_count" integer DEFAULT 0;--> statement-breakpoint
ALTER TABLE "documents" ALTER COLUMN "status" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "documents" ALTER COLUMN "status" DROP DEFAULT;--> statement-breakpoint
DROP TYPE "doc_status";--> statement-breakpoint
CREATE TYPE "doc_status" AS ENUM('pending', 'processing', 'processed', 'failed');--> statement-breakpoint
ALTER TABLE "documents" ALTER COLUMN "status" SET DATA TYPE "doc_status" USING "status"::"doc_status";--> statement-breakpoint
ALTER TABLE "documents" ALTER COLUMN "status" SET DEFAULT 'pending'::"doc_status";--> statement-breakpoint
ALTER TABLE "kb_chunks" ALTER COLUMN "embedding" DROP NOT NULL;