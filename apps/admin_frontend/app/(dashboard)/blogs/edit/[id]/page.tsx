"use client";
import React from "react";
import { useMutation, useQuery } from "@apollo/client/react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { PageHeader } from "../../../../../components/ui/PageHeader";
import { BlogForm } from "../../components/BlogForm";
import {
  toBlogFormValues,
  toBlogInput,
} from "../../components/toBlogInput";
import { GET_ADMIN_BLOG } from "../../../../../lib/graphql/queries/blog.queries";
import { UPDATE_BLOG } from "../../../../../lib/graphql/mutations/blog.mutations";
import { Blog, BlogFormValues } from "../../types";

export default function EditBlogPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const { data, loading, error } = useQuery<{ adminBlog: Blog }>(
    GET_ADMIN_BLOG,
    { variables: { id }, fetchPolicy: "network-only" },
  );
  const [updateBlog, { loading: saving }] = useMutation(UPDATE_BLOG);

  const handleSubmit = async (values: BlogFormValues) => {
    try {
      await updateBlog({ variables: { id, input: toBlogInput(values) } });
      toast.success("Blog updated successfully");
      router.push("/blogs");
    } catch {
      // the error message is shown by the Apollo error link
    }
  };

  return (
    <div>
      <PageHeader
        lastUpdated={{ entity: "BLOG", id }}
        title="Edit Blog"
        breadcrumbs={[{ label: "Blogs", href: "/blogs" }, { label: "Edit Blog" }]}
      />
      {loading ? (
        <div className="rounded-xl border border-gray-200 bg-white p-10 text-center text-sm text-gray-400">
          Loading blog…
        </div>
      ) : error || !data?.adminBlog ? (
        <div className="rounded-xl border border-gray-200 bg-white p-10 text-center text-sm text-gray-500">
          Blog not found.
        </div>
      ) : (
        <BlogForm
          key={data.adminBlog.id}
          isEdit
          initialValues={toBlogFormValues(data.adminBlog)}
          isSaving={saving}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  );
}
