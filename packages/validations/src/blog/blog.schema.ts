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
});

export type BlogCategoryInput = z.infer<typeof blogCategorySchema>;
export type BlogInput = z.infer<typeof blogSchema>;
