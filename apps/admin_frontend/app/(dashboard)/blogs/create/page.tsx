"use client";
import React from "react";
import { useMutation } from "@apollo/client/react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { PageHeader } from "../../../../components/ui/PageHeader";
import { BlogForm } from "../components/BlogForm";
import { toBlogInput } from "../components/toBlogInput";
import { CREATE_BLOG } from "../../../../lib/graphql/mutations/blog.mutations";
import { BlogFormValues } from "../types";

export default function CreateBlogPage() {
  const router = useRouter();
  const [createBlog, { loading }] = useMutation(CREATE_BLOG);

  const handleSubmit = async (values: BlogFormValues) => {
    try {
      await createBlog({ variables: { input: toBlogInput(values) } });
      toast.success("Blog created successfully");
      router.push("/blogs");
    } catch {
      // the error message is shown by the Apollo error link
    }
  };

  return (
    <div>
      <PageHeader
        title="Add Blog"
        breadcrumbs={[{ label: "Blogs", href: "/blogs" }, { label: "Add Blog" }]}
      />
      <BlogForm isSaving={loading} onSubmit={handleSubmit} />
    </div>
  );
}
