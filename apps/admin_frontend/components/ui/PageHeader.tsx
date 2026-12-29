import React from "react";
import { Breadcrumb, BreadcrumbItem } from "@repo/ui";
import { LastUpdatedText } from "./LastUpdated";
import type { LastEditEntity } from "../../lib/lastEdit/useLastEdit";

interface PageHeaderProps {
  title: string;
  breadcrumbs: BreadcrumbItem[];
  homeHref?: string;
  /** edit pages: shows which account updated this record last */
  lastUpdated?: { entity: LastEditEntity; id?: string | null };
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  breadcrumbs,
  homeHref = "/home",
  lastUpdated,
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
      {lastUpdated && (
        <LastUpdatedText {...lastUpdated} className="sm:ml-auto" />
      )}
    </div>
  );
};
