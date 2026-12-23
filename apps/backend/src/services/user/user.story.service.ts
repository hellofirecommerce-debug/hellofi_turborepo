// Website "Stories": the published blogs written in the admin panel.
import prisma from "@repo/db";
import { Prisma } from "@prisma/client";
import {
  newsletterSchema,
  storiesInputSchema,
  StoriesInput,
} from "@repo/validations";
import { cachedStories, getStoriesVersion } from "../../lib/redis/storyCache";
import { handleServiceError } from "../../lib/utils/error";
import { validateOrThrow } from "../../lib/utils/validateOrThrow";

const WORDS_PER_MINUTE = 200;

const storyInclude = {
  categories: {
    select: { id: true, name: true, slug: true },
    orderBy: { order: "asc" as const },
  },
  author: { select: { fName: true, lName: true, designation: true } },
};
type BlogRow = Prisma.BlogGetPayload<{ include: typeof storyInclude }>;

const firstImage = (html: string) =>
  html
    .match(/<img\b[^>]*?\bsrc=["'](https?:\/\/[^"']+)["']/i)?.[1]
    ?.replace(/&amp;/g, "&") ?? null;

/** used when no read time was entered in the admin panel */
const estimateMinutes = (html: string) => {
  const words = html
    .replace(/<[^>]*>/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
};

const toCard = (b: BlogRow) => ({
  id: b.id,
  title: b.title,
  slug: b.slug,
  image: firstImage(b.rawHtmlContent),
  readMinutes: b.readMinutes ?? estimateMinutes(b.rawHtmlContent),
  publishedAt: (b.publishedAt ?? b.createdAt).toISOString(),
  authorName: b.author ? `${b.author.fName} ${b.author.lName}`.trim() : null,
  categories: b.categories,
});

interface StoriesFilter {
  category?: string | null;
  search?: string | null;
  offset: number;
  limit: number;
}

class UserStoryService {
  async getVersion() {
    try {
      return await getStoriesVersion();
    } catch (error) {
      return handleServiceError(error);
    }
  }

  async getCategories() {
    try {
      return await cachedStories("categories", () =>
        prisma.blogCategory.findMany({
          select: { id: true, name: true, slug: true },
          orderBy: [{ order: "asc" }, { name: "asc" }],
        }),
      );
    } catch (error) {
      return handleServiceError(error);
    }
  }

  /** newest first */
  async getStories(raw: StoriesInput) {
    try {
      const input = validateOrThrow(storiesInputSchema, raw);
      // searches can be anything → always from the database
      if (input.search) return await this.findStories(input);
      return await cachedStories(
        `list:${input.category || "all"}:${input.offset}:${input.limit}`,
        () => this.findStories(input),
        // made-up categories or page numbers must not fill Redis
        (result) => result.stories.length > 0,
      );
    } catch (error) {
      return handleServiceError(error);
    }
  }

  private async findStories({
    category,
    search,
    offset,
    limit,
  }: StoriesFilter) {
    const where: Prisma.BlogWhereInput = {
      status: "PUBLISHED",
      ...(category && { categories: { some: { slug: category } } }),
      ...(search && { title: { contains: search, mode: "insensitive" } }),
    };
    const [total, blogs] = await Promise.all([
      prisma.blog.count({ where }),
      prisma.blog.findMany({
        where,
        include: storyInclude,
        orderBy: [{ publishedAt: "desc" }, { id: "asc" }],
        skip: offset,
        take: limit,
      }),
    ]);
    return { total, stories: blogs.map(toCard) };
  }

  async getStoryBySlug(slug: string) {
    try {
      return await cachedStories(`story:${slug}`, async () => {
        const blog = await prisma.blog.findFirst({
          where: { slug, status: "PUBLISHED" },
          include: storyInclude,
        });
        if (!blog) return null;
        return {
          ...toCard(blog),
          authorDesignation: blog.author?.designation ?? null,
          content: blog.rawHtmlContent,
          summaryPoints: blog.summaryPoints,
          metaTitle: blog.metaTitle,
          metaDescription: blog.metaDescription,
          keywords: blog.keywords,
        };
      });
    } catch (error) {
      return handleServiceError(error);
    }
  }

  async subscribe(rawEmail: string) {
    try {
      const { email } = validateOrThrow(newsletterSchema, { email: rawEmail });
      // already subscribed → same answer, nothing changes
      await prisma.newsletterSubscriber.createMany({
        data: [{ email }],
        skipDuplicates: true,
      });
      return true;
    } catch (error) {
      return handleServiceError(error);
    }
  }
}

export default new UserStoryService();
