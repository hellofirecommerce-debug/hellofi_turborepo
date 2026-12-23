-- AlterTable
ALTER TABLE "blogs" ADD COLUMN "publishedAt" TIMESTAMP(3),
ADD COLUMN "readMinutes" INTEGER;

-- blogs that are already live keep the date they were written
UPDATE "blogs" SET "publishedAt" = "createdAt" WHERE "status" = 'PUBLISHED';

-- CreateIndex
CREATE INDEX "blogs_status_publishedAt_idx" ON "blogs"("status", "publishedAt");

-- CreateTable
CREATE TABLE "newsletter_subscribers" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "newsletter_subscribers_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "newsletter_subscribers_email_key" ON "newsletter_subscribers"("email");
