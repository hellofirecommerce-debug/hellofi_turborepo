-- AlterTable
ALTER TABLE "users" ADD COLUMN     "bio" TEXT,
ADD COLUMN     "designation" TEXT,
ADD COLUMN     "permissions" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "username" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");


-- Existing ADMIN accounts keep the full access they had before roles existed
UPDATE "users"
SET "permissions" = ARRAY[
  'CATALOGUE:MANAGE', 'SELLING_PRODUCTS:MANAGE', 'SELLING_ORDERS:MANAGE',
  'QUESTIONNAIRES:MANAGE', 'BUYING_PRODUCTS:MANAGE', 'INVENTORY:MANAGE',
  'BANNERS:MANAGE', 'BLOGS:MANAGE'
]
WHERE "userType" = 'ADMIN';
