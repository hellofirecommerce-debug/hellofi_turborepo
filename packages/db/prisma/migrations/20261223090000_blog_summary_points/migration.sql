-- AlterTable
ALTER TABLE "blogs" ADD COLUMN "summaryPoints" TEXT[] DEFAULT ARRAY[]::TEXT[];
