-- SEO hybrid authoring foundation (additive only).
-- Existing rows are unaffected: every new Article column is nullable or defaulted.
-- publishedAt remains the legacy "is published" signal; status is nullable and
-- derived from publishedAt when null (see src/lib/articleStatus.ts).

-- CreateEnum
CREATE TYPE "ArticleStatus" AS ENUM ('DRAFT', 'IN_REVIEW', 'PUBLISHED', 'SCHEDULED', 'ARCHIVED');

-- AlterTable
ALTER TABLE "Article" ADD COLUMN "primaryKeyword" TEXT;
ALTER TABLE "Article" ADD COLUMN "excerpt" TEXT;
ALTER TABLE "Article" ADD COLUMN "ogImage" TEXT;
ALTER TABLE "Article" ADD COLUMN "canonicalUrl" TEXT;
ALTER TABLE "Article" ADD COLUMN "readingTime" INTEGER;
ALTER TABLE "Article" ADD COLUMN "status" "ArticleStatus";
ALTER TABLE "Article" ADD COLUMN "scheduledFor" TIMESTAMP(3);
ALTER TABLE "Article" ADD COLUMN "sourceUrls" JSONB NOT NULL DEFAULT '[]';
ALTER TABLE "Article" ADD COLUMN "sectionOutline" JSONB NOT NULL DEFAULT '[]';
ALTER TABLE "Article" ADD COLUMN "faq" JSONB NOT NULL DEFAULT '[]';
ALTER TABLE "Article" ADD COLUMN "seoScore" INTEGER;
ALTER TABLE "Article" ADD COLUMN "lastReviewedAt" TIMESTAMP(3);
ALTER TABLE "Article" ADD COLUMN "authorRef" TEXT;
ALTER TABLE "Article" ADD COLUMN "lang" TEXT NOT NULL DEFAULT 'en';

-- CreateIndex
CREATE INDEX "Article_status_idx" ON "Article"("status");
CREATE INDEX "Article_primaryKeyword_idx" ON "Article"("primaryKeyword");

-- CreateTable
CREATE TABLE "ArticleVenture" (
    "articleId" TEXT NOT NULL,
    "ventureId" TEXT NOT NULL,

    CONSTRAINT "ArticleVenture_pkey" PRIMARY KEY ("articleId","ventureId")
);

-- CreateTable
CREATE TABLE "Keyword" (
    "id" TEXT NOT NULL,
    "term" TEXT NOT NULL,
    "intent" TEXT,
    "difficulty" TEXT,
    "volumeSource" TEXT,
    "targetArticleId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'NEW',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Keyword_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ContentBrief" (
    "id" TEXT NOT NULL,
    "articleId" TEXT,
    "primaryKeyword" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "destination" TEXT,
    "intent" TEXT,
    "audience" TEXT,
    "angle" TEXT,
    "cta" TEXT,
    "suggestedLinks" JSONB NOT NULL DEFAULT '[]',
    "wordCount" INTEGER,
    "createdBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ContentBrief_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Keyword_term_key" ON "Keyword"("term");
CREATE INDEX "Keyword_targetArticleId_idx" ON "Keyword"("targetArticleId");
CREATE INDEX "Keyword_status_idx" ON "Keyword"("status");
CREATE INDEX "ArticleVenture_ventureId_idx" ON "ArticleVenture"("ventureId");
CREATE INDEX "ContentBrief_articleId_idx" ON "ContentBrief"("articleId");

-- AddForeignKey
ALTER TABLE "ArticleVenture" ADD CONSTRAINT "ArticleVenture_articleId_fkey" FOREIGN KEY ("articleId") REFERENCES "Article"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ArticleVenture" ADD CONSTRAINT "ArticleVenture_ventureId_fkey" FOREIGN KEY ("ventureId") REFERENCES "Venture"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Keyword" ADD CONSTRAINT "Keyword_targetArticleId_fkey" FOREIGN KEY ("targetArticleId") REFERENCES "Article"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "ContentBrief" ADD CONSTRAINT "ContentBrief_articleId_fkey" FOREIGN KEY ("articleId") REFERENCES "Article"("id") ON DELETE SET NULL ON UPDATE CASCADE;