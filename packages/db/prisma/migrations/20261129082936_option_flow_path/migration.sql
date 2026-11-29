/*
  Warnings:

  - You are about to drop the column `isRedirect` on the `selling_options` table. All the data in the column will be lost.
  - You are about to drop the column `redirectTo` on the `selling_options` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "OptionFlowAction" AS ENUM ('CONTINUE', 'GO_TO_STEP', 'GO_TO_QUOTE');

-- AlterTable
ALTER TABLE "selling_options" DROP COLUMN "isRedirect",
DROP COLUMN "redirectTo",
ADD COLUMN     "flowAction" "OptionFlowAction" NOT NULL DEFAULT 'CONTINUE',
ADD COLUMN     "nextStepIds" TEXT[] DEFAULT ARRAY[]::TEXT[];
