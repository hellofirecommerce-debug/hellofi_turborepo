-- Default SEO text for each kind of page (only the ones staff changed)
CREATE TABLE "seo_templates" (
    "pageType" TEXT NOT NULL,
    "metaTitle" TEXT NOT NULL,
    "metaDescription" TEXT NOT NULL,
    "h1" TEXT NOT NULL,
    "indexable" BOOLEAN NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "seo_templates_pkey" PRIMARY KEY ("pageType")
);

-- Own SEO text of a single page
CREATE TABLE "seo_pages" (
    "path" TEXT NOT NULL,
    "pageType" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "metaTitle" TEXT,
    "metaDescription" TEXT,
    "h1" TEXT,
    "indexable" BOOLEAN,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "seo_pages_pkey" PRIMARY KEY ("path")
);

CREATE INDEX "seo_pages_pageType_updatedAt_idx" ON "seo_pages"("pageType", "updatedAt");
