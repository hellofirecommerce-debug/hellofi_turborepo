// Old site (MongoDB) → new site (Postgres): blog categories first, then blogs.
// Safe to run again: only adds what is missing, never changes existing rows.
import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();
import prisma from "@repo/db";
import dns from "node:dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const blogCategorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true },
    metaTitle: String,
    metaDescription: String,
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

const blogSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true },
    rawHtmlContent: { type: String, required: true },
    status: { type: String, default: "draft" },
    categories: [{ type: mongoose.Schema.Types.ObjectId }],
    tags: [String],
    seoMetadata: {
      metaTitle: String,
      metaDescription: String,
      keywords: [String],
    },
    author: { type: mongoose.Schema.Types.ObjectId },
  },
  { timestamps: true },
);

const MongoBlogCategory = mongoose.model("BlogCategory", blogCategorySchema);
const MongoBlog = mongoose.model("Blog", blogSchema);

const STATUS = {
  draft: "DRAFT",
  published: "PUBLISHED",
  archived: "ARCHIVED",
} as const;

const text = (value?: string | null) => value?.trim() || null;

const list = (values?: string[] | null) => [
  ...new Set((values ?? []).map((v) => (v ?? "").trim()).filter(Boolean)),
];

// same rule as the admin form: a-z, 0-9 and single hyphens, none at the ends
const cleanSlug = (slug?: string | null) =>
  (slug ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

// many old blogs are saved as a whole page → keep only what is inside <body>
const cleanHtml = (html?: string | null) =>
  (html ?? "")
    .replace(/<!doctype[^>]*>/gi, "")
    .replace(/<head\b[^>]*>[\s\S]*?<\/head>/gi, "")
    .replace(/<\/?(?:html|body)\b[^>]*>/gi, "")
    .trim();

/** returns: old category id → category id in Postgres */
async function migrateCategories() {
  const categories = await MongoBlogCategory.find({}).lean();
  console.log(`Found ${categories.length} blog categories`);

  const idMap = new Map<string, string>();
  let added = 0;
  let existed = 0;
  let failed = 0;

  for (const category of categories) {
    const oldId = category._id.toString();
    try {
      const name = (category.name ?? "").trim();
      const slug = cleanSlug(category.slug);
      if (!name || !slug) {
        console.log(`⚠️ Category ${oldId} has no name or slug — skipping`);
        failed++;
        continue;
      }

      // ── Already there (same id, name or slug) → use that one for the blogs ──
      const existing = await prisma.blogCategory.findFirst({
        where: { OR: [{ id: oldId }, { slug }, { name }] },
        select: { id: true },
      });
      if (existing) {
        idMap.set(oldId, existing.id);
        existed++;
        continue;
      }

      await prisma.blogCategory.create({
        data: {
          id: oldId,
          name,
          slug,
          metaTitle: text(category.metaTitle),
          metaDescription: text(category.metaDescription),
          order: category.order ?? 0,
          createdAt: category.createdAt,
          updatedAt: category.updatedAt,
        },
      });
      idMap.set(oldId, oldId);
      added++;
      console.log(`✅ Category migrated: ${name}`);
    } catch (err) {
      failed++;
      console.error(`❌ Error migrating category ${category.name}:`, err);
    }
  }

  console.log(
    `Categories — ${added} added, ${existed} already there, ${failed} failed\n`,
  );
  return { idMap, failed };
}

async function migrateBlogs(categoryIds: Map<string, string>) {
  const blogs = await MongoBlog.find({}).sort({ createdAt: 1 }).lean();
  console.log(`Found ${blogs.length} blogs`);

  // authors are linked only if that user exists in Postgres with the same id
  const authorIds = list(blogs.map((b) => b.author?.toString() ?? ""));
  const authors = new Set(
    (
      await prisma.user.findMany({
        where: { id: { in: authorIds } },
        select: { id: true },
      })
    ).map((u) => u.id),
  );

  let added = 0;
  let existed = 0;
  let failed = 0;

  for (const blog of blogs) {
    const id = blog._id.toString();
    try {
      const title = (blog.title ?? "").trim();
      const slug = cleanSlug(blog.slug);
      const rawHtmlContent = cleanHtml(blog.rawHtmlContent);
      if (!title || !slug || !rawHtmlContent) {
        console.log(`⚠️ Blog ${id} has no title, slug or content — skipping`);
        failed++;
        continue;
      }

      const existing = await prisma.blog.findFirst({
        where: { OR: [{ id }, { slug }] },
        select: { id: true },
      });
      if (existing) {
        if (existing.id !== id) {
          console.log(`⚠️ Slug "${slug}" is used by another blog — skipping`);
        }
        existed++;
        continue;
      }

      if (slug !== blog.slug) {
        console.log(`ℹ️ Slug changed: "${blog.slug}" → "${slug}"`);
      }

      const status = STATUS[blog.status as keyof typeof STATUS] ?? "DRAFT";
      const authorId = blog.author?.toString();
      const categories = list(
        (blog.categories ?? []).map((c) => categoryIds.get(c.toString()) ?? ""),
      );

      await prisma.blog.create({
        data: {
          id,
          title,
          slug,
          rawHtmlContent,
          status,
          tags: list(blog.tags),
          metaTitle: text(blog.seoMetadata?.metaTitle) ?? title,
          metaDescription: text(blog.seoMetadata?.metaDescription),
          keywords: list(blog.seoMetadata?.keywords),
          authorId: authorId && authors.has(authorId) ? authorId : null,
          // imageUrls lists only images in the NEW bucket (they get deleted with
          // the blog). Old images stay on the old CDN, linked in the content.
          imageUrls: [],
          // keep the old dates so the newest blog stays first
          publishedAt: status === "PUBLISHED" ? blog.createdAt : null,
          createdAt: blog.createdAt,
          updatedAt: blog.updatedAt,
          categories: { connect: categories.map((c) => ({ id: c })) },
        },
      });
      added++;
      console.log(`✅ Blog migrated: ${title}`);
    } catch (err) {
      failed++;
      console.error(`❌ Error migrating blog ${blog.title}:`, err);
    }
  }

  console.log(
    `\nBlogs — ${added} added, ${existed} already there, ${failed} failed`,
  );
  return failed;
}

async function migrate() {
  await mongoose.connect(process.env.MONGODB_URI!);
  console.log("Connected to MongoDB");

  const { idMap, failed } = await migrateCategories();
  const failedBlogs = await migrateBlogs(idMap);
  if (failed + failedBlogs > 0) process.exitCode = 1;
}

migrate()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
    await prisma.$disconnect();
  });
