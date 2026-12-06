-- Real OTA review import: record the source account and original visit date.
CREATE TYPE "ImportedPlatform" AS ENUM ('VIATOR', 'GET_YOUR_GUIDE', 'TRIPADVISOR', 'AIRBNB');

ALTER TABLE "Review"
  ADD COLUMN "originalPlatform" "ImportedPlatform",
  ADD COLUMN "visitDate" TIMESTAMP(3);

CREATE INDEX "Review_originalPlatform_idx" ON "Review"("originalPlatform");
