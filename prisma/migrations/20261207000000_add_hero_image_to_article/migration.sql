-- Add hero_image column to Article table for hero image URL
ALTER TABLE "Article" ADD COLUMN IF NOT EXISTS "hero_image" TEXT;