-- Growth measurement & content-health foundation (additive only).
-- Existing rows are unaffected: both tables are new.

-- CreateTable
CREATE TABLE "SearchMetric" (
    "id" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "source" TEXT NOT NULL,
    "impressions" INTEGER NOT NULL DEFAULT 0,
    "clicks" INTEGER NOT NULL DEFAULT 0,
    "ctr" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "position" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SearchMetric_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ContentHealth" (
    "id" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "contentType" TEXT NOT NULL,
    "decayScore" INTEGER NOT NULL DEFAULT 0,
    "nextRefreshAt" TIMESTAMP(3),
    "lastReviewedAt" TIMESTAMP(3),
    "inboundLinks" INTEGER NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL DEFAULT 'OK',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ContentHealth_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SearchMetric_url_date_source_key" ON "SearchMetric"("url","date","source");
CREATE INDEX "SearchMetric_url_idx" ON "SearchMetric"("url");
CREATE INDEX "SearchMetric_date_idx" ON "SearchMetric"("date");
CREATE INDEX "SearchMetric_source_idx" ON "SearchMetric"("source");
CREATE UNIQUE INDEX "ContentHealth_url_key" ON "ContentHealth"("url");
CREATE INDEX "ContentHealth_status_idx" ON "ContentHealth"("status");
CREATE INDEX "ContentHealth_nextRefreshAt_idx" ON "ContentHealth"("nextRefreshAt");
CREATE INDEX "ContentHealth_decayScore_idx" ON "ContentHealth"("decayScore");