"use client";
// Add or edit one brand / series / product override for an option.
import React, { useEffect, useState } from "react";
import { useMutation, useQuery } from "@apollo/client/react";
import { useDebounce } from "use-debounce";
import { toast } from "sonner";
import { Button, Input, Label, Modal } from "@repo/ui";
import { FilterSelect, toOptions } from "../../../../../components/filters/FilterSelect";
import { useCategoryBrandOptions } from "../../../../../components/filters/useCategoryBrandOptions";
import { GET_SERIES } from "../../../../../lib/graphql/queries/series.queries";
import { GET_SELLING_PRODUCTS } from "../../../../../lib/graphql/queries/sellingProduct.queries";
import {
  ACTIONS,
  KIND_META,
  SCORE_TYPES,
  ScoreAction,
  ScoreKind,
  ScoreRow,
  ScoreType,
} from "../types";

interface Props {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  optionId: string;
  categoryId?: string;
  /** row being edited; undefined = adding */
  editing?: ScoreRow;
  /** targets that already have an override, per kind (can't add twice) */
  taken: Record<ScoreKind, Set<string>>;
}

const KINDS: ScoreKind[] = ["PRODUCT", "SERIES", "BRAND"];

export const OptionScoreModal: React.FC<Props> = ({
  open,
  onClose,
  onSaved,
  optionId,
  categoryId,
  editing,
  taken,
}) => {
  const [kind, setKind] = useState<ScoreKind>("PRODUCT");
  const [target, setTarget] = useState<{ id: string; name: string } | null>(null);
  const [action, setAction] = useState<ScoreAction>("DECREMENT");
  const [scoreType, setScoreType] = useState<ScoreType>("PER");
  const [score, setScore] = useState("0");
  const [search, setSearch] = useState("");
  const [debouncedSearch] = useDebounce(search, 400);

  // reset every time the modal opens
  useEffect(() => {
    if (!open) return;
    setKind(editing?.kind ?? "PRODUCT");
    setTarget(editing ? { id: editing.targetId, name: editing.targetName } : null);
    setAction(editing?.action ?? "DECREMENT");
    setScoreType(editing?.scoreType ?? "PER");
    setScore(String(editing?.score ?? 0));
    setSearch("");
  }, [open, editing]);

  // ── target pickers (limited to the option's category) ──
  const { brandOptions } = useCategoryBrandOptions(categoryId);
  const { data: seriesData } = useQuery<{ getSeries: { items: { id: string; seriesName: string }[] } }>(
    GET_SERIES,
    { variables: { filter: { categoryId, pageSize: 200 } }, skip: !open || kind !== "SERIES" || !!editing },
  );
  const { data: productData, loading: productsLoading } = useQuery<{
    getSellingProducts: { items: { id: string; productName: string }[] };
  }>(GET_SELLING_PRODUCTS, {
    variables: { filter: { categoryId, search: debouncedSearch || undefined, pageSize: 20 } },
    skip: !open || kind !== "PRODUCT" || !!editing,
  });

  const targetOptions =
    kind === "BRAND"
      ? brandOptions
      : kind === "SERIES"
        ? toOptions(seriesData?.getSeries?.items ?? [], (s) => s.id, (s) => s.seriesName)
        : toOptions(productData?.getSellingProducts?.items ?? [], (p) => p.id, (p) => p.productName);

  // targets that already have an override are shown but not selectable
  const selectable = targetOptions.map((o) => ({
    ...o,
    label: taken[kind].has(o.value) ? `${o.label} (already added)` : o.label,
    disabled: taken[kind].has(o.value),
  }));

  const meta = KIND_META[kind];
  const [create, { loading: creating }] = useMutation(meta.create);
  const [update, { loading: updating }] = useMutation(meta.update);
  const saving = creating || updating;

  const handleSave = async () => {
    const value = Number(score);
    if (!score.trim() || !Number.isFinite(value)) {
      toast.error("Please enter a score, for example 10 or 10.5");
      return;
    }
    if (!editing && !target) {
      toast.error(`Select a ${meta.label.toLowerCase()}`);
      return;
    }

    try {
      if (editing) {
        await update({ variables: { input: { id: editing.id, score: value, scoreType, action } } });
      } else {
        await create({
          variables: {
            input: {
              optionId,
              [meta.idKey]: target!.id,
              [meta.nameKey]: target!.name,
              score: value,
              scoreType,
              action,
            },
          },
        });
      }
      toast.success(editing ? "Override updated" : "Override added");
      onSaved();
      onClose();
    } catch (err: any) {
      toast.error(err?.message || "Could not save the override");
    }
  };

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      title={editing ? `Edit ${meta.label} Override` : "Add Score Override"}
      description={
        editing
          ? editing.targetName
          : "Replace this option's default score for one product, series or brand."
      }
      size="md"
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="outline" size="md" onClick={onClose}>
            Cancel
          </Button>
          <Button size="md" onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : editing ? "Update" : "Add Override"}
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        {/* what the override applies to */}
        {!editing && (
          <div className="flex flex-col gap-1.5">
            <Label>Applies to</Label>
            <div className="grid grid-cols-3 gap-2">
              {KINDS.map((k) => (
                <Button
                  key={k}
                  type="button"
                  size="md"
                  variant={kind === k ? "default" : "outline"}
                  onClick={() => {
                    setKind(k);
                    setTarget(null);
                  }}
                >
                  {KIND_META[k].label}
                </Button>
              ))}
            </div>
          </div>
        )}

        {!editing && (
          <div className="flex flex-col gap-1.5">
            {kind === "PRODUCT" && (
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search product name..."
              />
            )}
            <div className="flex flex-col gap-1.5">
              <Label>{meta.label}</Label>
              <select
                title={meta.label}
                value={target?.id ?? ""}
                onChange={(e) => {
                  const opt = selectable.find((o) => o.value === e.target.value);
                  setTarget(opt ? { id: opt.value, name: opt.label } : null);
                }}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white text-gray-900 focus:outline-none focus:ring-[3px] focus:border-[rgb(33,76,123)] focus:ring-[rgb(33,76,123)]/25"
              >
                <option value="">
                  {kind === "PRODUCT" && productsLoading ? "Searching..." : `Select ${meta.label.toLowerCase()}`}
                </option>
                {selectable.map((o) => (
                  <option key={o.value} value={o.value} disabled={o.disabled}>
                    {o.label}
                  </option>
                ))}
              </select>
              {!categoryId && (
                <p className="text-xs text-amber-600">
                  This option&apos;s category is unknown — showing all {meta.label.toLowerCase()}s.
                </p>
              )}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <FilterSelect
            label="Action"
            value={action}
            onChange={(v) => setAction((v as ScoreAction) ?? "NONE")}
            options={ACTIONS.map((a) => ({ value: a, label: a }))}
          />
          <FilterSelect
            label="Score Type"
            value={scoreType}
            onChange={(v) => setScoreType((v as ScoreType) ?? "PER")}
            options={SCORE_TYPES}
          />
          <div className="flex flex-col gap-1.5">
            <Label>Score</Label>
            <Input
              type="number"
              step="any"
              value={score}
              onChange={(e) => setScore(e.target.value)}
            />
          </div>
        </div>
      </div>
    </Modal>
  );
};
