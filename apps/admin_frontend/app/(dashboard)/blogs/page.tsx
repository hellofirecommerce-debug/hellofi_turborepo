"use client";
import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery } from "@apollo/client/react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Badge, Button, ConfirmDialog } from "@repo/ui";
import { toast } from "sonner";
import { PageHeader } from "../../../components/ui/PageHeader";
import { useListState } from "../../../lib/hooks/useListState";
import { Table } from "../../../components/table/Table";
import { TableHeader } from "../../../components/table/TableHeader";
import { TableBody } from "../../../components/table/TableBody";
import { TableRow } from "../../../components/table/TableRow";
import { TableCell } from "../../../components/table/TableCell";
import { GET_ADMIN_BLOGS } from "../../../lib/graphql/queries/blog.queries";
import { DELETE_BLOG } from "../../../lib/graphql/mutations/blog.mutations";
import {
  Blog,
  BlogStatus,
  STATUS_BADGE,
  STATUS_OPTIONS,
  formatDate,
} from "./types";

const iconButton =
  "h-8 w-8 border border-gray-200 text-gray-500 hover:border-[rgb(33,76,123)] hover:text-[rgb(33,76,123)] hover:bg-blue-50";

export default function BlogsPage() {
  const [status, setStatus] = useListState<BlogStatus | "">("status", "");
  const [search, setSearch] = useListState("search", "");
  const [deleteBlog, setDeleteBlog] = useState<Blog | null>(null);

  const { data, loading, refetch } = useQuery<{ adminBlogs: Blog[] }>(
    GET_ADMIN_BLOGS,
    { fetchPolicy: "cache-and-network" },
  );
  const [removeBlog, { loading: deleting }] = useMutation(DELETE_BLOG);

  const blogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (data?.adminBlogs ?? []).filter(
      (b) =>
        (!status || b.status === status) &&
        (!q ||
          b.title.toLowerCase().includes(q) ||
          b.slug.includes(q)),
    );
  }, [data, status, search]);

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
              {data?.adminBlogs.length ?? 0} total blogs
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
              value={status}
              onChange={(e) => setStatus(e.target.value as BlogStatus | "")}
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

        <div className="w-full overflow-x-auto">
          <div className="min-w-[900px]">
            <Table>
              <TableHeader>
                <TableCell isHeader>Title</TableCell>
                <TableCell isHeader>Status</TableCell>
                <TableCell isHeader>Categories</TableCell>
                <TableCell isHeader>Author</TableCell>
                <TableCell isHeader>Updated</TableCell>
                <TableCell isHeader>Action</TableCell>
              </TableHeader>
              <TableBody>
                {loading && !data ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="py-12 text-center text-gray-400"
                    >
                      Loading blogs…
                    </TableCell>
                  </TableRow>
                ) : blogs.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="py-12 text-center text-gray-400"
                    >
                      {data?.adminBlogs.length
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
                      <TableCell className="text-gray-500">
                        {formatDate(blog.updatedAt)}
                      </TableCell>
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
        </div>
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
