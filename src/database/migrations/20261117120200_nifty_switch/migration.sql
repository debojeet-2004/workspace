ALTER TABLE "documents" ALTER COLUMN "processing_status" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "documents" ALTER COLUMN "processing_status" DROP DEFAULT;--> statement-breakpoint
DROP TYPE "document_processing_status";--> statement-breakpoint
CREATE TYPE "document_processing_status" AS ENUM('uploading', 'uploaded', 'parsing', 'chunking', 'embedding', 'completed', 'failed');--> statement-breakpoint
ALTER TABLE "documents" ALTER COLUMN "processing_status" SET DATA TYPE "document_processing_status" USING "processing_status"::"document_processing_status";--> statement-breakpoint
ALTER TABLE "documents" ALTER COLUMN "processing_status" SET DEFAULT 'uploading'::"document_processing_status";