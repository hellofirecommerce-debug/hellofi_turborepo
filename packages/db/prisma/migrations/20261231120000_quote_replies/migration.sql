-- Replies the staff send to a quote request (new table only)
CREATE TYPE "QuoteReplyStatus" AS ENUM ('SENDING', 'SENT', 'NOT_SENT', 'FAILED');

CREATE TABLE "quote_replies" (
    "id" TEXT NOT NULL,
    "quoteRequestId" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "status" "QuoteReplyStatus" NOT NULL DEFAULT 'SENDING',
    "sentById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "quote_replies_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "quote_replies_quoteRequestId_createdAt_idx" ON "quote_replies"("quoteRequestId", "createdAt");

ALTER TABLE "quote_replies" ADD CONSTRAINT "quote_replies_quoteRequestId_fkey" FOREIGN KEY ("quoteRequestId") REFERENCES "quote_requests"("id") ON DELETE CASCADE ON UPDATE CASCADE;
