"use client";
import React, { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { SEO_PAGE_TYPES, getSeoPageType } from "@repo/validations";
import { Badge, Button, ConfirmDialog, Label, Modal } from "@repo/ui";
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
  RESET_SEO_TEMPLATE,
  SAVE_SEO_TEMPLATE,
} from "../../../lib/graphql/mutations/seo.mutations";
import { SeoFields, SeoTextValues, findTextError } from "./SeoFields";
import { SeoTemplate } from "./types";
import { LastUpdatedCell } from "../../../components/ui/LastUpdated";

const iconButton =
  "h-8 w-8 border border-gray-200 text-gray-500 hover:border-[rgb(33,76,123)] hover:text-[rgb(33,76,123)] hover:bg-blue-50";

interface Props {
  templates: SeoTemplate[];
  loading: boolean;
  canEdit: boolean;
  onSaved: () => void;
}

export function DefaultFormats({
  templates,
  loading,
  canEdit,
  onSaved,
}: Props) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [editing, setEditing] = useState<SeoTemplate | null>(null);
  const [resetting, setResetting] = useState<SeoTemplate | null>(null);
  const [texts, setTexts] = useState<SeoTextValues>({
    metaTitle: "",
    metaDescription: "",
    h1: "",
  });
  const [indexable, setIndexable] = useState(true);
  const [error, setError] = useState("");

  const [save, { loading: saving }] = useMutation(SAVE_SEO_TEMPLATE);
  const [reset, { loading: removing }] = useMutation(RESET_SEO_TEMPLATE);

  const open = (template: SeoTemplate) => {
    const { metaTitle, metaDescription, h1 } = template;
    setTexts({ metaTitle, metaDescription, h1 });
    setIndexable(template.indexable);
    setError("");
    setEditing(template);
  };

  const handleSave = async () => {
    if (!editing) return;
    if (Object.values(texts).some((t) => !t.trim()))
      return setError("Fill the title, description and H1");
    const wrong = findTextError(editing.pageType, texts);
    if (wrong) return setError(wrong);
    try {
      await save({
        variables: { input: { pageType: editing.pageType, ...texts, indexable } },
      });
      toast.success("Default format saved");
      setEditing(null);
      onSaved();
    } catch {
      // shown by the Apollo error link
    }
  };

  const handleReset = async () => {
    if (!resetting) return;
    try {
      await reset({ variables: { pageType: resetting.pageType } });
      toast.success("Original text is back");
      setResetting(null);
      onSaved();
    } catch {
      // shown by the Apollo error link
    }
  };

  const example = editing && getSeoPageType(editing.pageType).example;

  return (
    <>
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
                templates.length === 0 &&
                Array.from({ length: pageSize }, (_, i) => (
                  <SkeletonRow key={i} colSpan={canEdit ? 7 : 6} />
                ))}
              {!loading && templates.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="py-12 text-center text-gray-400"
                  >
                    Could not load the formats
                  </TableCell>
                </TableRow>
              )}
              {SEO_PAGE_TYPES.slice((page - 1) * pageSize, page * pageSize).map((type) => {
                const template = templates.find((t) => t.pageType === type.key);
                if (!template) return null;
                return (
                  <TableRow key={type.key}>
                    <TableCell className="font-medium text-gray-800">
                      {type.label}
                      <span className="block max-w-64 truncate text-xs font-normal text-gray-400">
                        {type.example.path}
                      </span>
                    </TableCell>
                    <TableCell className="text-gray-600">
                      {template.metaTitle}
                    </TableCell>
                    <TableCell className="text-gray-600">{template.h1}</TableCell>
                    <TableCell className="text-gray-600">
                      {template.indexable ? "Yes" : "No"}
                    </TableCell>
                    <TableCell>
                      <Badge variant={template.isChanged ? "success" : "default"}>
                        {template.isChanged ? "Changed" : "Original"}
                      </Badge>
                    </TableCell>
                    <LastUpdatedCell entity="SEO_TEMPLATE" id={type.key} />
                    {canEdit && (
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Edit ${type.label}`}
                            onClick={() => open(template)}
                            className={iconButton}
                          >
                            <Pencil size={14} />
                          </Button>
                          {template.isChanged && (
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`Reset ${type.label}`}
                              title="Back to the original text"
                              onClick={() => setResetting(template)}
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

      {templates.length > 0 && (
        <Pagination
          currentPage={page}
          totalItems={SEO_PAGE_TYPES.length}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      )}

      <Modal
        isOpen={!!editing}
        onClose={() => setEditing(null)}
        title={
          editing ? `Default: ${getSeoPageType(editing.pageType).label}` : ""
        }
        description="Used by every page of this kind that has no text of its own."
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
        {editing && example && (
          <div className="flex flex-col gap-4">
            <SeoFields
              pageType={editing.pageType}
              path={example.path}
              words={example.words}
              values={texts}
              onChange={(values) => {
                setTexts(values);
                setError("");
              }}
            />
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="seo-indexable">Show on Google</Label>
              <select
                id="seo-indexable"
                value={indexable ? "yes" : "no"}
                onChange={(e) => setIndexable(e.target.value === "yes")}
                className="h-10 rounded-lg border border-gray-200 bg-white px-3 text-sm outline-none focus:border-gray-400"
              >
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
        title="Back to Original"
        description="The text you wrote for this kind of page is removed and the original text is used again."
        confirmLabel="Reset"
        isLoading={removing}
      />
    </>
  );
}
