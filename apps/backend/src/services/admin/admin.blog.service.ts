import prisma from "@repo/db";
import sharp from "sharp";
import {
  BLOG_STATUSES,
  BlogCategoryInput,
  BlogInput,
  blogCategorySchema,
  blogSchema,
} from "@repo/validations";
import {
  handleServiceError,
  throwInputError,
  throwNotFoundError,
} from "../../lib/utils/error";
import { validateOrThrow } from "../../lib/utils/validateOrThrow";
import { generateImageKey } from "../../lib/utils/imageKey";
import { refreshStories } from "../../lib/redis/storyCache";
import S3Service from "../common/s3.service";

const BLOG_IMAGE_FOLDER = "images/blogs";
const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB before compression
const MAX_IMAGE_WIDTH = 1600;

export interface BlogFilter {
  status?: (typeof BLOG_STATUSES)[number] | null;
  search?: string | null;
  page?: number | null;
  pageSize?: number | null;
  sortBy?: "title" | "updatedAt" | null;
  sortOrder?: string | null;
}

const blogInclude = {
  categories: { orderBy: { order: "asc" as const } },
  author: {
    select: { fName: true, lName: true, designation: true, bio: true },
  },
};

const cdnBase = () => (process.env.CDN_URL ?? "").replace(/\/+$/, "");

// "a-very-old-slug" already used → readable message instead of a server error
const isUniqueError = (error: unknown) =>
  (error as { code?: string })?.code === "P2002";

/**
 * S3 keys of the blog images used in the HTML.
 * Only images uploaded through the editor (our own CDN + blog folder) count;
 * images from other websites are left as they are.
 */
export const extractBlogImageKeys = (html: string): string[] => {
  const prefix = `${cdnBase()}/`;
  const keys = new Set<string>();
  for (const match of html.matchAll(/<img\b[^>]*?\bsrc=["']([^"']+)["']/gi)) {
    const src = match[1] ?? "";
    if (!src.startsWith(prefix)) continue;
    const key = decodeURI(src.slice(prefix.length).split(/[?#]/)[0] ?? "");
    if (key.startsWith(`${BLOG_IMAGE_FOLDER}/`)) keys.add(key);
  }
  return [...keys];
};

// a failed S3 delete must not stop saving / deleting the blog
const deleteImagesQuietly = async (keys: string[]) => {
  await Promise.all(
    keys.map((key) =>
      S3Service.deleteFile(key).catch((error) =>
        console.error(`[blog] could not delete image ${key}:`, error),
      ),
    ),
  );
};

// an image block left without a picture is saved by the editor as a bare <img>
const removeEmptyImages = (html: string) =>
  html.replace(/<img\b(?![^>]*\bsrc=["'][^"']+["'])[^>]*>/gi, "");

const toBlogData = (input: BlogInput) => ({
  title: input.title,
  slug: input.slug,
  rawHtmlContent: removeEmptyImages(input.rawHtmlContent),
  status: input.status ?? "DRAFT",
  tags: input.tags ?? [],
  metaTitle: input.metaTitle || input.title,
  metaDescription: input.metaDescription || null,
  keywords: input.keywords ?? [],
  imageUrls: extractBlogImageKeys(input.rawHtmlContent),
  readMinutes: input.readMinutes ?? null,
  summaryPoints: input.summaryPoints ?? [],
});

class AdminBlogService {
  // ── Images ──────────────────────────────────────────────────────────────
  /** Image chosen in the editor ("Upload" / paste / drag) → S3, returns its URL */
  async uploadBlogImage(buffer: Buffer, fileName: string) {
    try {
      if (!buffer?.length) return throwInputError("Image is required");
      if (buffer.length > MAX_IMAGE_BYTES) {
        return throwInputError("Image is too large. Maximum size is 10 MB");
      }

      let webp: Buffer;
      try {
        webp = await sharp(buffer, { animated: false })
          .rotate() // keep phone photos the right way up
          .resize({ width: MAX_IMAGE_WIDTH, withoutEnlargement: true })
          .webp({ quality: 80 })
          .toBuffer();
      } catch {
        return throwInputError(
          `"${fileName}" is not a supported image. Use JPG, PNG, WebP or GIF`,
        );
      }

      const key = `${BLOG_IMAGE_FOLDER}/${generateImageKey("content", "uploads")}`;
      await S3Service.uploadImage(webp, key);
      return { key, url: `${cdnBase()}/${key}` };
    } catch (error) {
      return handleServiceError(error);
    }
  }

  // ── Blogs ───────────────────────────────────────────────────────────────
  /** one page of the "All Blogs" table */
  async getBlogs(filter: BlogFilter = {}) {
    try {
      const page = Math.max(1, filter.page ?? 1);
      const pageSize = Math.min(100, Math.max(1, filter.pageSize ?? 10));
      const search = filter.search?.trim();
      const sortBy = filter.sortBy ?? "updatedAt";
      const sortOrder = filter.sortOrder === "asc" ? "asc" : "desc";

      const where = {
        ...(filter.status && { status: filter.status }),
        ...(search && {
          OR: [
            { title: { contains: search, mode: "insensitive" as const } },
            { slug: { contains: search, mode: "insensitive" as const } },
          ],
        }),
      };

      const [items, total] = await Promise.all([
        prisma.blog.findMany({
          where,
          include: blogInclude,
          omit: { rawHtmlContent: true }, // long, not shown in the table
          orderBy: [{ [sortBy]: sortOrder }, { id: "asc" }],
          skip: (page - 1) * pageSize,
          take: pageSize,
        }),
        prisma.blog.count({ where }),
      ]);
      return {
        items,
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize),
      };
    } catch (error) {
      return handleServiceError(error);
    }
  }

  async getBlogById(id: string) {
    try {
      const blog = await prisma.blog.findUnique({
        where: { id },
        include: blogInclude,
      });
      if (!blog) return throwNotFoundError("Blog not found");
      return blog;
    } catch (error) {
      return handleServiceError(error);
    }
  }

  async createBlog(payload: BlogInput, authorId?: string) {
    try {
      const input = validateOrThrow(blogSchema, payload);
      const created = await prisma.blog.create({
        data: {
          ...toBlogData(input),
          publishedAt: input.status === "PUBLISHED" ? new Date() : null,
          authorId: authorId ?? null,
          categories: {
            connect: (input.categoryIds ?? []).map((id) => ({ id })),
          },
        },
        include: blogInclude,
      });
      await refreshStories();
      return created;
    } catch (error) {
      if (isUniqueError(error)) {
        return throwInputError("This slug is already used by another blog");
      }
      return handleServiceError(error);
    }
  }

  async updateBlog(id: string, payload: BlogInput) {
    try {
      const input = validateOrThrow(blogSchema, payload);
      const existing = await prisma.blog.findUnique({ where: { id } });
      if (!existing) return throwNotFoundError("Blog not found");

      const data = toBlogData(input);
      const updated = await prisma.blog.update({
        where: { id },
        data: {
          ...data,
          // set once: editing a live blog must not move it to the top
          ...(data.status === "PUBLISHED" &&
            !existing.publishedAt && { publishedAt: new Date() }),
          categories: {
            set: (input.categoryIds ?? []).map((categoryId) => ({
              id: categoryId,
            })),
          },
        },
        include: blogInclude,
      });

      await refreshStories();

      // images removed from the content → remove from S3 too
      const stillUsed = new Set(data.imageUrls);
      await deleteImagesQuietly(
        existing.imageUrls.filter((key) => !stillUsed.has(key)),
      );
      return updated;
    } catch (error) {
      if (isUniqueError(error)) {
        return throwInputError("This slug is already used by another blog");
      }
      return handleServiceError(error);
    }
  }

  async deleteBlog(id: string) {
    try {
      const blog = await prisma.blog.findUnique({ where: { id } });
      if (!blog) return throwNotFoundError("Blog not found");
      await prisma.blog.delete({ where: { id } });
      await refreshStories();
      await deleteImagesQuietly(blog.imageUrls);
      return { id, message: "Blog deleted successfully" };
    } catch (error) {
      return handleServiceError(error);
    }
  }

  // ── Categories ──────────────────────────────────────────────────────────
  async getCategories() {
    try {
      return await prisma.blogCategory.findMany({
        include: { _count: { select: { blogs: true } } },
        orderBy: [{ order: "asc" }, { name: "asc" }],
      });
    } catch (error) {
      return handleServiceError(error);
    }
  }

  async saveCategory(payload: BlogCategoryInput, id?: string) {
    try {
      const input = validateOrThrow(blogCategorySchema, payload);
      const data = {
        name: input.name,
        slug: input.slug,
        metaTitle: input.metaTitle || null,
        metaDescription: input.metaDescription || null,
        order: input.order ?? 0,
      };
      const include = { _count: { select: { blogs: true } } };

      if (!id) {
        const created = await prisma.blogCategory.create({ data, include });
        await refreshStories();
        return created;
      }

      const existing = await prisma.blogCategory.findUnique({ where: { id } });
      if (!existing) return throwNotFoundError("Category not found");
      const updated = await prisma.blogCategory.update({
        where: { id },
        data,
        include,
      });
      await refreshStories();
      return updated;
    } catch (error) {
      if (isUniqueError(error)) {
        return throwInputError(
          "A category with this name or slug already exists",
        );
      }
      return handleServiceError(error);
    }
  }

  async deleteCategory(id: string) {
    try {
      const category = await prisma.blogCategory.findUnique({ where: { id } });
      if (!category) return throwNotFoundError("Category not found");
      // blogs stay; they are only removed from this category
      await prisma.blogCategory.delete({ where: { id } });
      await refreshStories();
      return { id, message: "Category deleted successfully" };
    } catch (error) {
      return handleServiceError(error);
    }
  }
}

export default new AdminBlogService();
