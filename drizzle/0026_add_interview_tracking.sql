-- Add missing fields to CallInterview table for tracking and soft-delete
ALTER TABLE "CallInterview" ADD COLUMN IF NOT EXISTS "isDeleted" boolean DEFAULT false;
ALTER TABLE "CallInterview" ADD COLUMN IF NOT EXISTS "updatedAt" timestamp DEFAULT CURRENT_TIMESTAMP;

-- Add missing fields to CallInterviewFeedback table for tracking and soft-delete
ALTER TABLE "CallInterviewFeedback" ADD COLUMN IF NOT EXISTS "isDeleted" boolean DEFAULT false;
ALTER TABLE "CallInterviewFeedback" ADD COLUMN IF NOT EXISTS "createdAt" timestamp DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE "CallInterviewFeedback" ADD COLUMN IF NOT EXISTS "updatedAt" timestamp DEFAULT CURRENT_TIMESTAMP;
