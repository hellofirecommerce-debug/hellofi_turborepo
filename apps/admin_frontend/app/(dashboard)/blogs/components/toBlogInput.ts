import { Blog, BlogFormValues, splitList } from "../types";

/** form values → BlogInput for the API */
export const toBlogInput = (values: BlogFormValues) => ({
  title: values.title.trim(),
  slug: values.slug.trim(),
  rawHtmlContent: values.rawHtmlContent,
  status: values.status,
  categoryIds: values.categoryIds,
  tags: splitList(values.tags),
  metaTitle: values.metaTitle.trim() || null,
  metaDescription: values.metaDescription.trim() || null,
  keywords: splitList(values.keywords),
});

/** saved blog → form values */
export const toBlogFormValues = (blog: Blog): BlogFormValues => ({
  title: blog.title,
  slug: blog.slug,
  rawHtmlContent: blog.rawHtmlContent ?? "",
  status: blog.status,
  categoryIds: blog.categories.map((c) => c.id),
  tags: blog.tags.join(", "),
  metaTitle: blog.metaTitle ?? "",
  metaDescription: blog.metaDescription ?? "",
  keywords: blog.keywords.join(", "),
});
