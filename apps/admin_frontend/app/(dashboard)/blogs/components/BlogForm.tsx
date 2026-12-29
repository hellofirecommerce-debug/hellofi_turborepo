"use client";
import React, { useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useMutation, useQuery } from "@apollo/client/react";
import { Button, Input, Label } from "@repo/ui";
import { toast } from "sonner";
import { GET_BLOG_CATEGORIES } from "../../../../lib/graphql/queries/blog.queries";
import { UPLOAD_BLOG_IMAGE } from "../../../../lib/graphql/mutations/blog.mutations";
import {
  BlogCategory,
  BlogFormValues,
  STATUS_OPTIONS,
  isEmptyHtml,
  toSlug,
} from "../types";

// the editor works only in the browser → never render it on the server
const RichTextEditor = dynamic(
  () => import("@repo/ui").then((m) => m.RichTextEditor),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[420px] items-center justify-center rounded-lg border border-gray-200 text-sm text-gray-400">
        Loading editor…
      </div>
    ),
  },
);

const MAX_IMAGE_MB = 10;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const emptyBlogForm: BlogFormValues = {
  title: "",
  slug: "",
  rawHtmlContent: "",
  status: "DRAFT",
  categoryIds: [],
  tags: "",
  metaTitle: "",
  metaDescription: "",
  keywords: "",
  readMinutes: "",
  summaryPoints: "",
};

interface Props {
  initialValues?: BlogFormValues;
  isEdit?: boolean;
  isSaving: boolean;
  onSubmit: (values: BlogFormValues) => Promise<void>;
}

const fieldClass =
  "h-10 w-full rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-gray-400";

export const BlogForm: React.FC<Props> = ({
  initialValues = emptyBlogForm,
  isEdit = false,
  isSaving,
  onSubmit,
}) => {
  const [form, setForm] = useState<BlogFormValues>(initialValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  // new blog: slug follows the title until the slug is typed by hand
  const slugTouched = useRef(isEdit);
  const [uploading, setUploading] = useState(0);

  const { data: categoryData, loading: categoriesLoading } = useQuery<{
    adminBlogCategories: BlogCategory[];
  }>(GET_BLOG_CATEGORIES, { fetchPolicy: "cache-and-network" });
  const categories = categoryData?.adminBlogCategories ?? [];

  const [uploadImage] = useMutation<{
    uploadBlogImage: { key: string; url: string };
  }>(UPLOAD_BLOG_IMAGE);

  const set = <K extends keyof BlogFormValues>(
    key: K,
    value: BlogFormValues[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const handleTitle = (title: string) => {
    setForm((prev) => ({
      ...prev,
      title,
      slug: slugTouched.current ? prev.slug : toSlug(title),
    }));
    setErrors((prev) => ({ ...prev, title: "", slug: "" }));
  };

  // image chosen in the editor → uploaded to S3 right away
  const uploadFile = async (file: File): Promise<string> => {
    if (!file.type.startsWith("image/")) {
      toast.error("Only images can be uploaded (JPG, PNG, WebP or GIF)");
      throw new Error("Not an image");
    }
    if (file.size > MAX_IMAGE_MB * 1024 * 1024) {
      toast.error(`Image is too large. Maximum size is ${MAX_IMAGE_MB} MB`);
      throw new Error("Image too large");
    }
    setUploading((n) => n + 1);
    try {
      const { data } = await uploadImage({ variables: { file } });
      if (!data?.uploadBlogImage.url) throw new Error("Upload failed");
      return data.uploadBlogImage.url;
    } finally {
      setUploading((n) => n - 1);
    }
  };

  const toggleCategory = (id: string) =>
    set(
      "categoryIds",
      form.categoryIds.includes(id)
        ? form.categoryIds.filter((c) => c !== id)
        : [...form.categoryIds, id],
    );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!form.title.trim()) next.title = "Blog title is required";
    if (!form.slug.trim()) next.slug = "Slug is required";
    else if (!SLUG_PATTERN.test(form.slug))
      next.slug = "Use only lowercase letters, numbers and single hyphens";
    if (isEmptyHtml(form.rawHtmlContent))
      next.rawHtmlContent = "Blog content is required";
    const minutes = Number(form.readMinutes);
    if (
      form.readMinutes &&
      !(Number.isInteger(minutes) && minutes >= 1 && minutes <= 120)
    )
      next.readMinutes = "Enter a whole number from 1 to 120";
    setErrors(next);
    if (Object.keys(next).length > 0) {
      toast.error("Please fix the highlighted fields");
      return;
    }
    await onSubmit(form);
  };

  const busy = isSaving || uploading > 0;

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_340px]"
    >
      {/* ── Main ── */}
      <div className="flex min-w-0 flex-col gap-5 rounded-xl border border-gray-200 bg-white p-5">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="blog-title">Blog Title *</Label>
          <Input
            id="blog-title"
            value={form.title}
            onChange={(e) => handleTitle(e.target.value)}
            placeholder="e.g. Best Used iPhones to Buy in 2026"
          />
          {errors.title && (
            <span className="text-xs text-red-500">{errors.title}</span>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="blog-slug">Slug (URL) *</Label>
          <Input
            id="blog-slug"
            value={form.slug}
            onChange={(e) => {
              slugTouched.current = true;
              set("slug", e.target.value.toLowerCase());
            }}
            onBlur={() => set("slug", toSlug(form.slug))}
            placeholder="best-used-iphones-to-buy-in-2026"
          />
          <span className="text-xs text-gray-500">
            hellofi.in/stories/{form.slug || "your-blog-slug"}
          </span>
          {errors.slug && (
            <span className="text-xs text-red-500">{errors.slug}</span>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label>Blog Content *</Label>
          <p className="text-xs text-gray-500">
            Type <b>/</b> for headings, lists and images. Add an image with the
            Upload tab, or paste or drag it from your computer.
          </p>
          <RichTextEditor
            content={form.rawHtmlContent}
            onChange={(html) => set("rawHtmlContent", html)}
            uploadFile={uploadFile}
            minHeight={420}
          />
          {uploading > 0 && (
            <span className="text-xs text-blue-600">Uploading image…</span>
          )}
          {errors.rawHtmlContent && (
            <span className="text-xs text-red-500">
              {errors.rawHtmlContent}
            </span>
          )}
        </div>
      </div>

      {/* ── Side ── */}
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="blog-status">Status</Label>
            <select
              id="blog-status"
              value={form.status}
              onChange={(e) =>
                set("status", e.target.value as BlogFormValues["status"])
              }
              className={`${fieldClass} cursor-pointer`}
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <span className="text-xs text-gray-500">
              Only published blogs are shown on the Stories page.
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="blog-read-minutes">Read Time (minutes)</Label>
            <Input
              id="blog-read-minutes"
              type="number"
              min={1}
              max={120}
              value={form.readMinutes}
              onChange={(e) => set("readMinutes", e.target.value)}
              placeholder="e.g. 10"
            />
            <span className="text-xs text-gray-500">
              Leave empty to calculate it from the text.
            </span>
            {errors.readMinutes && (
              <span className="text-xs text-red-500">{errors.readMinutes}</span>
            )}
          </div>

          <div className="flex gap-2">
            <Button type="submit" disabled={busy} className="flex-1">
              {uploading > 0
                ? "Uploading image…"
                : isSaving
                  ? "Saving…"
                  : isEdit
                    ? "Save Changes"
                    : "Create Blog"}
            </Button>
            <Link
              href="/blogs"
              className="inline-flex h-9 items-center rounded-md border border-gray-200 px-4 text-sm text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </Link>
          </div>
        </div>

        <fieldset className="flex flex-col gap-2 rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <legend className="text-sm font-medium text-gray-900">
              Categories
            </legend>
            <Link
              href="/blogs/categories"
              className="text-xs font-medium text-[rgb(33,76,123)] hover:underline"
            >
              Manage
            </Link>
          </div>
          {categoriesLoading && categories.length === 0 ? (
            <span className="text-sm text-gray-400">Loading…</span>
          ) : categories.length === 0 ? (
            <span className="text-sm text-gray-500">
              No categories yet.{" "}
              <Link
                href="/blogs/categories"
                className="text-[rgb(33,76,123)] hover:underline"
              >
                Add one
              </Link>
            </span>
          ) : (
            <div className="flex max-h-56 flex-col gap-1 overflow-y-auto">
              {categories.map((cat) => (
                <label
                  key={cat.id}
                  className="flex cursor-pointer items-center gap-2 rounded-md px-1 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
                >
                  <input
                    type="checkbox"
                    checked={form.categoryIds.includes(cat.id)}
                    onChange={() => toggleCategory(cat.id)}
                    className="size-4 accent-[rgb(33,76,123)]"
                  />
                  {cat.name}
                </label>
              ))}
            </div>
          )}
        </fieldset>

        <div className="flex flex-col gap-1.5 rounded-xl border border-gray-200 bg-white p-5">
          <Label htmlFor="blog-summary">Article Summary</Label>
          <textarea
            id="blog-summary"
            value={form.summaryPoints}
            onChange={(e) => set("summaryPoints", e.target.value)}
            rows={4}
            placeholder={"Every device gets a 40-point check\nBattery health is tested"}
            className="w-full resize-y rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-400"
          />
          <span className="text-xs text-gray-500">
            One point per line, up to 8. Shown beside the article; leave empty to
            hide the box.
          </span>
        </div>

        <div className="flex flex-col gap-1.5 rounded-xl border border-gray-200 bg-white p-5">
          <Label htmlFor="blog-tags">Tags</Label>
          <Input
            id="blog-tags"
            value={form.tags}
            onChange={(e) => set("tags", e.target.value)}
            placeholder="iphone, buying guide"
          />
          <span className="text-xs text-gray-500">Separate with commas</span>
        </div>

        <div className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm font-medium text-gray-900">SEO</p>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="blog-meta-title">Meta Title</Label>
            <Input
              id="blog-meta-title"
              value={form.metaTitle}
              onChange={(e) => set("metaTitle", e.target.value)}
              placeholder={form.title || "Uses the blog title if empty"}
              maxLength={200}
            />
            <span className="text-xs text-gray-500">
              {form.metaTitle.length}/60 recommended
            </span>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="blog-meta-description">Meta Description</Label>
            <textarea
              id="blog-meta-description"
              value={form.metaDescription}
              onChange={(e) => set("metaDescription", e.target.value)}
              rows={3}
              maxLength={500}
              placeholder="Short summary shown on Google"
              className="w-full resize-y rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-400"
            />
            <span className="text-xs text-gray-500">
              {form.metaDescription.length}/160 recommended
            </span>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="blog-keywords">Keywords</Label>
            <Input
              id="blog-keywords"
              value={form.keywords}
              onChange={(e) => set("keywords", e.target.value)}
              placeholder="used iphone, refurbished phone"
            />
            <span className="text-xs text-gray-500">Separate with commas</span>
          </div>
        </div>
      </div>
    </form>
  );
};
