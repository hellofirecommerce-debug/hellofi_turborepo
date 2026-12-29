"use client";
import React, { useState } from "react";
import { useMutation, useQuery } from "@apollo/client/react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Button, ConfirmDialog, Input, Label, Modal } from "@repo/ui";
import { toast } from "sonner";
import { PageHeader } from "../../../../components/ui/PageHeader";
import { Table } from "../../../../components/table/Table";
import { TableScroll } from "../../../../components/table/TableScroll";
import { TableHeader } from "../../../../components/table/TableHeader";
import { TableBody } from "../../../../components/table/TableBody";
import { TableRow } from "../../../../components/table/TableRow";
import { TableCell } from "../../../../components/table/TableCell";
import { GET_BLOG_CATEGORIES } from "../../../../lib/graphql/queries/blog.queries";
import {
  CREATE_BLOG_CATEGORY,
  DELETE_BLOG_CATEGORY,
  UPDATE_BLOG_CATEGORY,
} from "../../../../lib/graphql/mutations/blog.mutations";
import { BlogCategory, toSlug } from "../types";
import { LastUpdatedCell } from "../../../../components/ui/LastUpdated";

interface CategoryForm {
  name: string;
  slug: string;
  metaTitle: string;
  metaDescription: string;
  order: string;
}

const emptyForm: CategoryForm = {
  name: "",
  slug: "",
  metaTitle: "",
  metaDescription: "",
  order: "0",
};

export default function BlogCategoriesPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<BlogCategory | null>(null);
  const [form, setForm] = useState<CategoryForm>(emptyForm);
  const [slugTouched, setSlugTouched] = useState(false);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState<BlogCategory | null>(null);

  const { data, loading, refetch } = useQuery<{
    adminBlogCategories: BlogCategory[];
  }>(GET_BLOG_CATEGORIES, { fetchPolicy: "cache-and-network" });
  const categories = data?.adminBlogCategories ?? [];

  const [createCategory, { loading: creating }] =
    useMutation(CREATE_BLOG_CATEGORY);
  const [updateCategory, { loading: updating }] =
    useMutation(UPDATE_BLOG_CATEGORY);
  const [deleteCategory, { loading: removing }] =
    useMutation(DELETE_BLOG_CATEGORY);

  const openModal = (category: BlogCategory | null) => {
    setEditing(category);
    setForm(
      category
        ? {
            name: category.name,
            slug: category.slug,
            metaTitle: category.metaTitle ?? "",
            metaDescription: category.metaDescription ?? "",
            order: String(category.order),
          }
        : emptyForm,
    );
    setSlugTouched(!!category);
    setError("");
    setModalOpen(true);
  };

  const handleSave = async () => {
    const slug = toSlug(form.slug);
    if (!form.name.trim()) return setError("Category name is required");
    if (!slug) return setError("Slug is required");
    const input = {
      name: form.name.trim(),
      slug,
      metaTitle: form.metaTitle.trim() || null,
      metaDescription: form.metaDescription.trim() || null,
      order: Math.max(0, parseInt(form.order, 10) || 0),
    };
    try {
      if (editing) {
        await updateCategory({ variables: { id: editing.id, input } });
        toast.success("Category updated successfully");
      } else {
        await createCategory({ variables: { input } });
        toast.success("Category created successfully");
      }
      setModalOpen(false);
      refetch();
    } catch {
      // shown by the Apollo error link
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await deleteCategory({ variables: { id: deleting.id } });
      toast.success("Category deleted successfully");
      setDeleting(null);
      refetch();
    } catch {
      // shown by the Apollo error link
    }
  };

  return (
    <div>
      <PageHeader
        title="Blog Categories"
        breadcrumbs={[{ label: "Blogs", href: "/blogs" }, { label: "Categories" }]}
      />

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-semibold text-gray-900">
              All Categories
            </h2>
            <p className="mt-0.5 text-sm text-gray-500">
              {categories.length} total categories
            </p>
          </div>
          <Button
            size="md"
            className="w-full gap-2 sm:w-auto"
            onClick={() => openModal(null)}
          >
            <Plus size={15} />
            Add Category
          </Button>
        </div>

        <TableScroll>
          <div className="min-w-[880px]">
            <Table>
              <TableHeader>
                <TableCell isHeader>Name</TableCell>
                <TableCell isHeader>Slug</TableCell>
                <TableCell isHeader>Order</TableCell>
                <TableCell isHeader>Blogs</TableCell>
                <TableCell isHeader>Last Updated</TableCell>
                <TableCell isHeader>Action</TableCell>
              </TableHeader>
              <TableBody>
                {loading && !data ? (
                  <TableRow>
                    <TableCell colSpan={6} className="py-12 text-center text-gray-400">
                      Loading categories…
                    </TableCell>
                  </TableRow>
                ) : categories.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="py-12 text-center text-gray-400">
                      No categories yet. Click Add Category to create one.
                    </TableCell>
                  </TableRow>
                ) : (
                  categories.map((cat) => (
                    <TableRow key={cat.id}>
                      <TableCell className="font-medium text-gray-800">
                        {cat.name}
                      </TableCell>
                      <TableCell className="text-gray-500">{cat.slug}</TableCell>
                      <TableCell className="text-gray-500">{cat.order}</TableCell>
                      <TableCell className="text-gray-500">{cat.blogCount}</TableCell>
                      <LastUpdatedCell entity="BLOG_CATEGORY" id={cat.id} />
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Edit ${cat.name}`}
                            onClick={() => openModal(cat)}
                            className="h-8 w-8 border border-gray-200 text-gray-500 hover:border-[rgb(33,76,123)] hover:bg-blue-50 hover:text-[rgb(33,76,123)]"
                          >
                            <Pencil size={14} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Delete ${cat.name}`}
                            onClick={() => setDeleting(cat)}
                            className="h-8 w-8 border border-gray-200 text-gray-500 hover:border-red-300 hover:bg-red-50 hover:text-red-500"
                          >
                            <Trash2 size={14} />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </TableScroll>
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Category" : "Add Category"}
        size="lg"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={creating || updating}>
              {creating || updating ? "Saving…" : editing ? "Save Changes" : "Create"}
            </Button>
          </div>
        }
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="cat-name">Name *</Label>
            <Input
              id="cat-name"
              value={form.name}
              onChange={(e) => {
                const name = e.target.value;
                setForm((f) => ({
                  ...f,
                  name,
                  slug: slugTouched ? f.slug : toSlug(name),
                }));
                setError("");
              }}
              placeholder="e.g. Buying Guides"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="cat-slug">Slug *</Label>
            <Input
              id="cat-slug"
              value={form.slug}
              onChange={(e) => {
                setSlugTouched(true);
                setForm((f) => ({ ...f, slug: e.target.value.toLowerCase() }));
              }}
              onBlur={() => setForm((f) => ({ ...f, slug: toSlug(f.slug) }))}
              placeholder="buying-guides"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="cat-meta-title">Meta Title</Label>
            <Input
              id="cat-meta-title"
              value={form.metaTitle}
              onChange={(e) => setForm((f) => ({ ...f, metaTitle: e.target.value }))}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="cat-meta-desc">Meta Description</Label>
            <textarea
              id="cat-meta-desc"
              rows={3}
              value={form.metaDescription}
              onChange={(e) =>
                setForm((f) => ({ ...f, metaDescription: e.target.value }))
              }
              className="w-full resize-y rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-400"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="cat-order">Order</Label>
            <Input
              id="cat-order"
              type="number"
              min={0}
              value={form.order}
              onChange={(e) => setForm((f) => ({ ...f, order: e.target.value }))}
            />
            <span className="text-xs text-gray-500">Lower numbers show first</span>
          </div>
          {error && <span className="text-sm text-red-500">{error}</span>}
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        title="Delete Category"
        description={`Delete "${deleting?.name ?? ""}"? Blogs in it are kept; they are only removed from this category.`}
        confirmLabel="Delete"
        isLoading={removing}
      />
    </div>
  );
}
