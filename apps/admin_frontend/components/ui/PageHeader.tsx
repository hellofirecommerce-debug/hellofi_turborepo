import React from "react";
import { Breadcrumb, BreadcrumbItem } from "@repo/ui";

interface PageHeaderProps {
  title: string;
  breadcrumbs: BreadcrumbItem[];
  homeHref?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  breadcrumbs,
  homeHref = "/home",
}) => {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mb-6">
      <h1 className="text-lg lg:text-2xl font-bold text-gray-900">{title}</h1>
      <Breadcrumb
        items={breadcrumbs}
        homeHref={homeHref}
        showHome={true}
        className="w-auto"
      />
    </div>
  );
};
