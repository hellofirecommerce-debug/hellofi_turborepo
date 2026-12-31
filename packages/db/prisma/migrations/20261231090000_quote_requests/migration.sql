-- "Sell other gadgets" form (new table only, nothing else changes)
CREATE TYPE "QuoteRequestStatus" AS ENUM ('PENDING', 'RESPONSE_SENT', 'COMPLETED', 'CANCELLED');

CREATE TABLE "quote_requests" (
    "id" TEXT NOT NULL,
    "reqNo" TEXT NOT NULL,
    "status" "QuoteRequestStatus" NOT NULL DEFAULT 'PENDING',
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "pinCode" TEXT NOT NULL,
    "productName" TEXT NOT NULL,
    "productType" TEXT NOT NULL,
    "brand" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "storage" TEXT,
    "ram" TEXT,
    "currentMarketValue" TEXT NOT NULL,
    "age" TEXT NOT NULL,
    "physicalCondition" TEXT NOT NULL,
    "invoiceAvailability" TEXT NOT NULL,
    "accessories" TEXT NOT NULL,
    "moreAboutDevice" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "quote_requests_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "quote_requests_reqNo_key" ON "quote_requests"("reqNo");
CREATE INDEX "quote_requests_status_createdAt_idx" ON "quote_requests"("status", "createdAt");
CREATE INDEX "quote_requests_phone_createdAt_idx" ON "quote_requests"("phone", "createdAt");
