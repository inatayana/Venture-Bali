-- Add isAvailable column to Venture table for archive/restore functionality
ALTER TABLE "Venture" ADD COLUMN IF NOT EXISTS "isAvailable" BOOLEAN NOT NULL DEFAULT true;
CREATE INDEX IF NOT EXISTS "Venture_isAvailable_idx" ON "Venture" ("isAvailable");