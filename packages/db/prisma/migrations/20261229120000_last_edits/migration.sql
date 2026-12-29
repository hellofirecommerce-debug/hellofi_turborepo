-- Which staff account edited a record last (new table only, nothing else changes)
CREATE TABLE "last_edits" (
    "entity" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "editedById" TEXT,
    "editedByName" TEXT NOT NULL,
    "editedByUser" TEXT,
    "editedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "last_edits_pkey" PRIMARY KEY ("entity","entityId")
);
