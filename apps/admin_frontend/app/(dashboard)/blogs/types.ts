export type BlogStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export interface BlogCategory {
  id: string;
  name: string;
  slug: string;
  metaTitle?: string | null;
  metaDescription?: string | null;
  order: number;
  blogCount: number;
}

export interface Blog {
  id: string;
  title: string;
  slug: string;
  status: BlogStatus;
  tags: string[];
  metaTitle?: string | null;
  metaDescription?: string | null;
  keywords: string[];
  readMinutes?: number | null;
  summaryPoints: string[];
  categories: { id: string; name: string }[];
  author?: { fName: string; lName: string } | null;
  rawHtmlContent?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BlogFilter {
  page: number;
  pageSize: number;
  search?: string;
  status?: BlogStatus;
  sortBy: "title" | "updatedAt";
  sortOrder: "asc" | "desc";
}

export interface BlogsResponse {
  items: Blog[];
  total: number;
  totalPages: number;
}

export interface BlogFormValues {
  title: string;
  slug: string;
  rawHtmlContent: string;
  status: BlogStatus;
  categoryIds: string[];
  tags: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string;
  /** minutes as typed; "" = automatic */
  readMinutes: string;
  /** one point per line */
  summaryPoints: string;
}

export const STATUS_OPTIONS: { value: BlogStatus; label: string }[] = [
  { value: "DRAFT", label: "Draft" },
  { value: "PUBLISHED", label: "Published" },
  { value: "ARCHIVED", label: "Archived" },
];

export const STATUS_BADGE: Record<BlogStatus, "pending" | "active" | "default"> =
  {
    DRAFT: "pending",
    PUBLISHED: "active",
    ARCHIVED: "default",
  };

/** "Best Used iPhones (2026)!" → "best-used-iphones-2026" */
export const toSlug = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/[\s-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 200);

/** "a, b ,, c" → ["a", "b", "c"] (no duplicates) */
export const splitList = (text: string) => [
  ...new Set(
    text
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
  ),
];

/** editor HTML with no text and no image counts as empty */
export const isEmptyHtml = (html: string) =>
  !/<img\b[^>]*\bsrc=["'][^"']+["']/i.test(html) &&
  html
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .trim() === "";

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
