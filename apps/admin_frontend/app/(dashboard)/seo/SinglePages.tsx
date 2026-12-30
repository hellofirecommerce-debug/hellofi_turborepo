"use client";
import React, { useEffect, useState } from "react";
import { useLazyQuery, useMutation, useQuery } from "@apollo/client/react";
import {
  PAGE_H1,
  SEO_PAGE_TYPES,
  SeoPageType,
  fillSeoWords,
  getSeoPageType,
} from "@repo/validations";
import { Badge, Button, ConfirmDialog, Input, Label, Modal } from "@repo/ui";
import { Pencil, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Table } from "../../../components/table/Table";
import { TableScroll } from "../../../components/table/TableScroll";
import { TableHeader } from "../../../components/table/TableHeader";
import { TableBody } from "../../../components/table/TableBody";
import { TableRow } from "../../../components/table/TableRow";
import { TableCell } from "../../../components/table/TableCell";
import { Pagination } from "../../../components/table/Pagination";
import { SkeletonRow } from "../../../components/ui/SkeletonRow";
import {
  GET_SEO_PAGES,
  GET_SEO_PAGE_BY_LINK,
} from "../../../lib/graphql/queries/seo.queries";
import {
  RESET_SEO_PAGE,
  SAVE_SEO_PAGE,
} from "../../../lib/graphql/mutations/seo.mutations";
import { SeoFields, SeoTextValues, findTextError } from "./SeoFields";
import { SeoPageRow, SeoTemplate, toWordValues } from "./types";
import { LastUpdatedCell } from "../../../components/ui/LastUpdated";

const iconButton =
  "h-8 w-8 border border-gray-200 text-gray-500 hover:border-[rgb(33,76,123)] hover:text-[rgb(33,76,123)] hover:bg-blue-50";
const selectClass =
  "h-10 rounded-lg border border-gray-200 bg-white px-3 text-sm outline-none focus:border-gray-400";

type Indexable = "default" | "yes" | "no";
const toIndexable = (value: boolean | null | undefined): Indexable =>
  value == null ? "default" : value ? "yes" : "no";

interface Props {
  templates: SeoTemplate[];
  canEdit: boolean;
}

export function SinglePages({ templates, canEdit }: Props) {
  const [pageType, setPageType] = useState<SeoPageType>("HOME");
  const [typed, setTyped] = useState("");
  const [search, setSearch] = useState("");
  const [customOnly, setCustomOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [link, setLink] = useState("");

  const [editing, setEditing] = useState<SeoPageRow | null>(null);
  const [resetting, setResetting] = useState<SeoPageRow | null>(null);
  const [texts, setTexts] = useState<SeoTextValues>({
    metaTitle: "",
    metaDescription: "",
    h1: "",
  });
  const [indexable, setIndexable] = useState<Indexable>("default");
  const [error, setError] = useState("");

  // search a moment after the last letter
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(typed.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [typed]);

  const { data, previousData, loading, refetch } = useQuery<{
    adminSeoPages: { items: SeoPageRow[]; total: number };
  }>(GET_SEO_PAGES, {
    variables: {
      input: {
        pageType,
        search,
        customOnly,
        offset: (page - 1) * pageSize,
        limit: pageSize,
      },
    },
    fetchPolicy: "cache-and-network",
  });
  const result = (data ?? previousData)?.adminSeoPages;
  const rows = result?.items ?? [];
  const total = result?.total ?? 0;

  // the last row of the last page was reset (Only own text) → one page back
  const loadedTotal = data?.adminSeoPages.total;
  useEffect(() => {
    if (loadedTotal === undefined) return;
    const lastPage = Math.max(1, Math.ceil(loadedTotal / pageSize));
    if (page > lastPage) setPage(lastPage);
  }, [loadedTotal, page, pageSize]);

  const [findPage, { loading: finding }] = useLazyQuery<{
    adminSeoPageByLink: SeoPageRow;
  }>(GET_SEO_PAGE_BY_LINK, { fetchPolicy: "network-only" });
  const [save, { loading: saving }] = useMutation(SAVE_SEO_PAGE);
  const [reset, { loading: removing }] = useMutation(RESET_SEO_PAGE);

  const defaultsOf = (row: { path: string; pageType: SeoPageType }) => {
    const template = templateOf(row.pageType);
    return { ...template, h1: PAGE_H1[row.path] ?? template.h1 };
  };
  const templateOf = (type: SeoPageType) =>
    templates.find((t) => t.pageType === type) ?? getSeoPageType(type).defaults;

  const defaultIndexable = (row: SeoPageRow) =>
    templateOf(row.pageType).indexable && !row.unlisted;

  const open = (row: SeoPageRow) => {
    setTexts({
      metaTitle: row.own?.metaTitle ?? "",
      metaDescription: row.own?.metaDescription ?? "",
      h1: row.own?.h1 ?? "",
    });
    setIndexable(toIndexable(row.own?.indexable));
    setError("");
    setEditing(row);
  };

  const openLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!link.trim()) return;
    // a wrong link is shown by the Apollo error link
    const { data: found } = await findPage({
      variables: { link: link.trim() },
    }).catch(() => ({ data: undefined }));
    if (!found) return;
    setPageType(found.adminSeoPageByLink.pageType);
    setPage(1);
    setLink("");
    open(found.adminSeoPageByLink);
  };

  const handleSave = async () => {
    if (!editing) return;
    const wrong = findTextError(editing.pageType, texts);
    if (wrong) return setError(wrong);
    const input = {
      metaTitle: texts.metaTitle.trim() || null,
      metaDescription: texts.metaDescription.trim() || null,
      h1: texts.h1.trim() || null,
      indexable: indexable === "default" ? null : indexable === "yes",
    };
    if (Object.values(input).every((v) => v === null))
      return setError("Fill at least one field");
    try {
      await save({ variables: { link: editing.path, input } });
      toast.success("SEO text saved. It shows on the website in 1–2 minutes.");
      setEditing(null);
      refetch();
    } catch {
      // shown by the Apollo error link
    }
  };

  const handleReset = async () => {
    if (!resetting) return;
    try {
      await reset({ variables: { path: resetting.path } });
      toast.success("The page uses the default text again");
      setResetting(null);
      refetch();
    } catch {
      // shown by the Apollo error link
    }
  };

  return (
    <>
      <div className="flex flex-col gap-3 border-b border-gray-100 p-5">
        {canEdit && (
          <form onSubmit={openLink} className="flex flex-col gap-2 sm:flex-row">
            <Input
              aria-label="Page link"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              placeholder="Paste a page link, e.g. https://hellofi.in/buy-used-gadgets/products?brand=apple"
            />
            <Button
              type="submit"
              disabled={finding || !link.trim()}
              className="shrink-0"
            >
              {finding ? "Opening…" : "Open Page"}
            </Button>
          </form>
        )}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <select
            aria-label="Kind of page"
            value={pageType}
            onChange={(e) => {
              setPageType(e.target.value as SeoPageType);
              setPage(1);
            }}
            className={selectClass}
          >
            {SEO_PAGE_TYPES.map((type) => (
              <option key={type.key} value={type.key}>
                {type.label}
              </option>
            ))}
          </select>
          <Input
            aria-label="Search pages"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            placeholder="Search by name"
          />
          <label className="flex shrink-0 items-center gap-2 text-sm text-gray-600">
            <input
              type="checkbox"
              checked={customOnly}
              onChange={(e) => {
                setCustomOnly(e.target.checked);
                setPage(1);
              }}
            />
            Only own text
          </label>
        </div>
      </div>

      <TableScroll resetKey={page}>
        <div className="min-w-[1080px]">
          <Table>
            <TableHeader>
              <TableCell isHeader>Page</TableCell>
              <TableCell isHeader>Meta Title</TableCell>
              <TableCell isHeader>H1</TableCell>
              <TableCell isHeader>On Google</TableCell>
              <TableCell isHeader>Text</TableCell>
              <TableCell isHeader>Last Updated</TableCell>
              {canEdit && <TableCell isHeader>Action</TableCell>}
            </TableHeader>
            <TableBody>
              {loading &&
                !result &&
                Array.from({ length: pageSize }, (_, i) => (
                  <SkeletonRow key={i} colSpan={canEdit ? 7 : 6} />
                ))}
              {(result || !loading) && rows.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="py-12 text-center text-gray-400"
                  >
                    {loading
                      ? "Loading…"
                      : pageType === "BUY_FILTERS" && !search
                        ? "No pages yet. Paste the link of a filtered page above to add one."
                        : "No pages found"}
                  </TableCell>
                </TableRow>
              )}
              {rows.map((row) => {
                const words = toWordValues(row.words);
                const template = defaultsOf(row);
                return (
                  <TableRow key={row.path}>
                    <TableCell className="font-medium text-gray-800">
                      {row.label}
                      <span className="block max-w-72 truncate text-xs font-normal text-gray-400">
                        {row.path}
                      </span>
                    </TableCell>
                    <TableCell className="text-gray-600">
                      {fillSeoWords(
                        row.own?.metaTitle || template.metaTitle,
                        words,
                      )}
                    </TableCell>
                    <TableCell className="text-gray-600">
                      {fillSeoWords(row.own?.h1 || template.h1, words)}
                    </TableCell>
                    <TableCell className="text-gray-600">
                      {(row.own?.indexable ?? defaultIndexable(row))
                        ? "Yes"
                        : "No"}
                    </TableCell>
                    <TableCell>
                      <Badge variant={row.own ? "success" : "default"}>
                        {row.own ? "Own text" : "Default"}
                      </Badge>
                    </TableCell>
                    <LastUpdatedCell entity="SEO_PAGE" id={row.path} />
                    {canEdit && (
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Edit ${row.label}`}
                            onClick={() => open(row)}
                            className={iconButton}
                          >
                            <Pencil size={14} />
                          </Button>
                          {row.own && (
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`Reset ${row.label}`}
                              title="Use the default text again"
                              onClick={() => setResetting(row)}
                              className={iconButton}
                            >
                              <RotateCcw size={14} />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </TableScroll>

      {total > 0 && (
        <Pagination
          currentPage={page}
          totalItems={total}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      )}

      <Modal
        isOpen={!!editing}
        onClose={() => setEditing(null)}
        title={editing?.label ?? ""}
        description="Leave a field empty to use the default text."
        size="xl"
        footer={
          <div className="flex items-center justify-end gap-2">
            {error && (
              <span className="mr-auto text-sm text-red-500">{error}</span>
            )}
            <Button variant="outline" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? "Saving…" : "Save"}
            </Button>
          </div>
        }
      >
        {editing && (
          <div className="flex flex-col gap-4">
            <SeoFields
              pageType={editing.pageType}
              path={editing.path}
              words={toWordValues(editing.words)}
              values={texts}
              fallback={defaultsOf(editing)}
              onChange={(values) => {
                setTexts(values);
                setError("");
              }}
            />
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="seo-indexable">Show on Google</Label>
              <select
                id="seo-indexable"
                value={indexable}
                onChange={(e) => setIndexable(e.target.value as Indexable)}
                className={selectClass}
              >
                <option value="default">
                  Default ({defaultIndexable(editing) ? "Yes" : "No"})
                </option>
                <option value="yes">Yes</option>
                <option value="no">No</option>
              </select>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={!!resetting}
        onClose={() => setResetting(null)}
        onConfirm={handleReset}
        title="Use Default Text"
        description={`The text you wrote for "${resetting?.label ?? ""}" is removed and the default text is used again.`}
        confirmLabel="Reset"
        isLoading={removing}
      />
    </>
  );
}
