"use client";
import React, { useState } from "react";
import { useQuery } from "@apollo/client/react";
import { PageHeader } from "../../../components/ui/PageHeader";
import { useCurrentAdmin } from "../../../lib/hooks/useAdminAuth";
import { canManage } from "../../../lib/access";
import { GET_SEO_TEMPLATES } from "../../../lib/graphql/queries/seo.queries";
import { DefaultFormats } from "./DefaultFormats";
import { SinglePages } from "./SinglePages";
import { SeoTemplate } from "./types";

const TABS = [
  { key: "formats", label: "Default Formats" },
  { key: "pages", label: "Single Pages" },
] as const;

export default function SeoPage() {
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("formats");
  const canEdit = canManage(useCurrentAdmin(), "SEO");
  const { data, loading, refetch } = useQuery<{
    adminSeoTemplates: SeoTemplate[];
  }>(GET_SEO_TEMPLATES, { fetchPolicy: "cache-and-network" });
  const templates = data?.adminSeoTemplates ?? [];

  return (
    <div>
      <PageHeader title="SEO" breadcrumbs={[{ label: "SEO" }]} />

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-100 px-5 pt-4">
          <p className="text-sm text-gray-500">
            {tab === "formats"
              ? "One text for every page of the same kind."
              : "Own text for one page. It is used instead of the default format."}
          </p>
          <div role="tablist" className="mt-3 flex gap-6">
            {TABS.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={tab === key}
                onClick={() => setTab(key)}
                className={`border-b-2 pb-3 text-sm font-medium ${
                  tab === key
                    ? "border-[rgb(33,76,123)] text-[rgb(33,76,123)]"
                    : "border-transparent text-gray-500 hover:text-gray-800"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {tab === "formats" ? (
          <DefaultFormats
            templates={templates}
            loading={loading}
            canEdit={canEdit}
            onSaved={refetch}
          />
        ) : (
          <SinglePages templates={templates} canEdit={canEdit} />
        )}
      </div>
    </div>
  );
}
