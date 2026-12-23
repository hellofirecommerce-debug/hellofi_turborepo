import * as z from "zod";

export const BLOG_STATUSES = ["DRAFT", "PUBLISHED", "ARCHIVED"] as const;

// lowercase words joined by "-" → "best-used-iphones-2026"
const slugSchema = z
  .string()
  .trim()
  .min(1, "Slug is required")
  .max(200, "Slug is too long")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Use only lowercase letters, numbers and single hyphens",
  );

const optionalText = (max: number) =>
  z.string().trim().max(max).optional().nullable();

export const blogCategorySchema = z.object({
  name: z.string().trim().min(1, "Category name is required").max(100),
  slug: slugSchema,
  metaTitle: optionalText(200),
  metaDescription: optionalText(500),
  order: z.number().int().min(0).optional(),
});

export const blogSchema = z.object({
  title: z.string().trim().min(1, "Blog title is required").max(200),
  slug: slugSchema,
  rawHtmlContent: z.string().trim().min(1, "Blog content is required"),
  status: z.enum(BLOG_STATUSES).optional(),
  categoryIds: z.array(z.string().min(1)).max(20).optional(),
  tags: z.array(z.string().trim().min(1).max(50)).max(30).optional(),
  metaTitle: optionalText(200),
  metaDescription: optionalText(500),
  keywords: z.array(z.string().trim().min(1).max(80)).max(30).optional(),
  // "Article Summary" box on the website
  summaryPoints: z
    .array(
      z.string().trim().min(1).max(200, "Keep each summary point under 200 letters"),
    )
    .max(8, "Add 8 summary points at most")
    .optional(),
  // null = worked out from the length of the text
  readMinutes: z
    .number()
    .int("Read time must be a whole number")
    .min(1, "Read time must be at least 1 minute")
    .max(120, "Read time can be 120 minutes at most")
    .optional()
    .nullable(),
});

// ── Website "Stories" page ──
export const storiesInputSchema = z.object({
  category: z.string().trim().max(200).nullish(),
  search: z.string().trim().max(60).nullish(),
  offset: z.number().int().min(0).nullish().transform((v) => v ?? 0),
  limit: z.number().int().min(1).max(20).nullish().transform((v) => v ?? 9),
});

export const newsletterSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254, "Email is too long")
    .email("Please enter a valid email"),
});

export type BlogCategoryInput = z.infer<typeof blogCategorySchema>;
export type BlogInput = z.infer<typeof blogSchema>;
export type StoriesInput = z.input<typeof storiesInputSchema>;
