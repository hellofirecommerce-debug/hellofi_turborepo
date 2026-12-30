"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery } from "@apollo/client/react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Badge, Button, ConfirmDialog } from "@repo/ui";
import { toast } from "sonner";
import { PageHeader } from "../../../components/ui/PageHeader";
import { useListState } from "../../../lib/hooks/useListState";
import { Table } from "../../../components/table/Table";
import { TableScroll } from "../../../components/table/TableScroll";
import { TableHeader } from "../../../components/table/TableHeader";
import { TableBody } from "../../../components/table/TableBody";
import { TableRow } from "../../../components/table/TableRow";
import { TableCell } from "../../../components/table/TableCell";
import { SortableHeader } from "../../../components/table/SortableHeader";
import { Pagination } from "../../../components/table/Pagination";
import { SkeletonRow } from "../../../components/ui/SkeletonRow";
import { GET_ADMIN_BLOGS } from "../../../lib/graphql/queries/blog.queries";
import { DELETE_BLOG } from "../../../lib/graphql/mutations/blog.mutations";
import {
  Blog,
  BlogFilter,
  BlogStatus,
  BlogsResponse,
  STATUS_BADGE,
  STATUS_OPTIONS,
  formatDate,
} from "./types";
import { LastUpdatedCell } from "../../../components/ui/LastUpdated";

const iconButton =
  "h-8 w-8 border border-gray-200 text-gray-500 hover:border-[rgb(33,76,123)] hover:text-[rgb(33,76,123)] hover:bg-blue-50";

const DEFAULT_FILTER: BlogFilter = {
  page: 1,
  pageSize: 10,
  sortBy: "updatedAt",
  sortOrder: "desc",
};

export default function BlogsPage() {
  // kept when coming back from the edit page, reset from any other page
  const [filter, setFilter] = useListState<BlogFilter>(
    "filter",
    DEFAULT_FILTER,
  );
  const [search, setSearch] = useState(filter.search ?? "");
  const [deleteBlog, setDeleteBlog] = useState<Blog | null>(null);

  const { data, previousData, loading, refetch } = useQuery<{
    adminBlogs: BlogsResponse;
  }>(GET_ADMIN_BLOGS, {
    variables: { filter },
    fetchPolicy: "cache-and-network",
  });
  const [removeBlog, { loading: deleting }] = useMutation(DELETE_BLOG);

  // the old page stays visible while the next one loads
  const response = (data ?? previousData)?.adminBlogs;
  const blogs = response?.items ?? [];
  const total = response?.total ?? 0;

  // search a moment after the last letter
  useEffect(() => {
    const text = search.trim() || undefined;
    if (text === filter.search) return;
    const timer = setTimeout(
      () => setFilter((prev) => ({ ...prev, search: text, page: 1 })),
      300,
    );
    return () => clearTimeout(timer);
  }, [search, filter.search, setFilter]);

  // the last blog of the last page was deleted → go to the page before it
  const lastPage = Math.max(1, data?.adminBlogs.totalPages ?? filter.page);
  useEffect(() => {
    if (filter.page > lastPage)
      setFilter((prev) => ({ ...prev, page: lastPage }));
  }, [filter.page, lastPage, setFilter]);

  const handleSort = (key: string) =>
    setFilter((prev) => ({
      ...prev,
      sortBy: key as BlogFilter["sortBy"],
      sortOrder:
        prev.sortBy === key && prev.sortOrder === "desc" ? "asc" : "desc",
      page: 1,
    }));
  const currentSort = { key: filter.sortBy, dir: filter.sortOrder };

  const handleDelete = async () => {
    if (!deleteBlog) return;
    try {
      await removeBlog({ variables: { id: deleteBlog.id } });
      toast.success("Blog deleted successfully");
      setDeleteBlog(null);
      refetch();
    } catch {
      // shown by the Apollo error link
    }
  };

  return (
    <div>
      <PageHeader title="Blogs" breadcrumbs={[{ label: "Blogs" }]} />

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-gray-100 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-base font-semibold text-gray-900">All Blogs</h2>
            <p className="mt-0.5 text-sm text-gray-500">
              {total} total blogs
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title or slug"
              aria-label="Search blogs"
              className="h-10 rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-gray-400 sm:w-64"
            />
            <select
              value={filter.status ?? ""}
              onChange={(e) => {
                const status = (e.target.value || undefined) as
                  | BlogStatus
                  | undefined;
                setFilter((prev) => ({ ...prev, status, page: 1 }));
              }}
              aria-label="Filter by status"
              className="h-10 cursor-pointer rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-gray-400"
            >
              <option value="">All statuses</option>
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <Link href="/blogs/create">
              <Button size="md" className="w-full gap-2 sm:w-auto">
                <Plus size={15} />
                Add Blog
              </Button>
            </Link>
          </div>
        </div>

        <TableScroll resetKey={filter.page}>
          <div className="min-w-[900px]">
            <Table>
              <TableHeader>
                <TableCell isHeader>
                  <SortableHeader
                    label="Title"
                    sortKey="title"
                    currentSort={currentSort}
                    onSort={handleSort}
                  />
                </TableCell>
                <TableCell isHeader>Status</TableCell>
                <TableCell isHeader>Categories</TableCell>
                <TableCell isHeader>Author</TableCell>
                <TableCell isHeader>
                  <SortableHeader
                    label="Last Updated"
                    sortKey="updatedAt"
                    currentSort={currentSort}
                    onSort={handleSort}
                  />
                </TableCell>
                <TableCell isHeader>Action</TableCell>
              </TableHeader>
              <TableBody>
                {loading && !response ? (
                  Array.from({ length: filter.pageSize }, (_, i) => (
                    <SkeletonRow key={i} colSpan={6} />
                  ))
                ) : blogs.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="py-12 text-center text-gray-400"
                    >
                      {filter.search || filter.status
                        ? "No blogs match your search"
                        : "No blogs yet. Click Add Blog to write the first one."}
                    </TableCell>
                  </TableRow>
                ) : (
                  blogs.map((blog) => (
                    <TableRow key={blog.id}>
                      <TableCell className="max-w-[360px]">
                        <p className="truncate font-medium text-gray-800">
                          {blog.title}
                        </p>
                        <p className="truncate text-xs text-gray-400">
                          /{blog.slug}
                        </p>
                      </TableCell>
                      <TableCell>
                        <Badge variant={STATUS_BADGE[blog.status]} size="sm">
                          {blog.status.charAt(0) +
                            blog.status.slice(1).toLowerCase()}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-gray-500">
                        {blog.categories.length
                          ? blog.categories.map((c) => c.name).join(", ")
                          : "—"}
                      </TableCell>
                      <TableCell className="text-gray-500">
                        {blog.author
                          ? `${blog.author.fName} ${blog.author.lName}`
                          : "—"}
                      </TableCell>
                      <LastUpdatedCell
                        entity="BLOG"
                        id={blog.id}
                        fallback={formatDate(blog.updatedAt)}
                      />
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/blogs/edit/${blog.id}`}
                            aria-label={`Edit ${blog.title}`}
                          >
                            <Button variant="ghost" size="icon" className={iconButton}>
                              <Pencil size={14} />
                            </Button>
                          </Link>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Delete ${blog.title}`}
                            onClick={() => setDeleteBlog(blog)}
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

        {total > 0 && (
          <Pagination
            currentPage={filter.page}
            totalItems={total}
            pageSize={filter.pageSize}
            onPageChange={(page) => setFilter((prev) => ({ ...prev, page }))}
            onPageSizeChange={(pageSize) =>
              setFilter((prev) => ({ ...prev, pageSize, page: 1 }))
            }
          />
        )}
      </div>

      <ConfirmDialog
        isOpen={!!deleteBlog}
        onClose={() => setDeleteBlog(null)}
        onConfirm={handleDelete}
        title="Delete Blog"
        description={`Delete "${deleteBlog?.title ?? ""}"? Its images will also be removed. This cannot be undone.`}
        confirmLabel="Delete"
        isLoading={deleting}
      />
    </div>
  );
}
