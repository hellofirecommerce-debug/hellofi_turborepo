"use client";
// Option Scores: pick an option (category → assessment → step → condition → option),
// then add / edit / delete its brand, series and product score overrides.
import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery } from "@apollo/client/react";
import { useRouter, useSearchParams } from "next/navigation";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge, Button, ConfirmDialog } from "@repo/ui";
import { PageHeader } from "../../../../components/ui/PageHeader";
import { CascadeFilter } from "../../../../components/ui/CascadeFilter";
import { FilterSelect, toOptions } from "../../../../components/filters/FilterSelect";
import { Table } from "../../../../components/table/Table";
import { TableScroll } from "../../../../components/table/TableScroll";
import { TableHeader } from "../../../../components/table/TableHeader";
import { TableBody } from "../../../../components/table/TableBody";
import { TableRow } from "../../../../components/table/TableRow";
import { TableCell } from "../../../../components/table/TableCell";
import { GET_OPTIONS, GET_OPTION_SCORES } from "../../../../lib/graphql/queries/option.queries";
import { OptionScoreModal } from "./components/OptionScoreModal";
import { KIND_META, OptionScores, ScoreKind, ScoreRow, formatEffect, toRows } from "./types";
import { LastUpdatedCell } from "../../../../components/ui/LastUpdated";

interface Cascade {
  categoryId?: string;
  assessmentId?: string;
  stepId?: string;
  conditionId?: string;
}

const KIND_BADGE: Record<ScoreKind, "info" | "default" | "success"> = {
  PRODUCT: "info",
  SERIES: "success",
  BRAND: "default",
};

function OptionScoresPage() {
  const router = useRouter();
  const params = useSearchParams();
  const optionId = params.get("optionId") ?? "";

  const [cascade, setCascade] = useState<Cascade>({});
  const [modal, setModal] = useState<{ open: boolean; editing?: ScoreRow }>({ open: false });
  const [deleting, setDeleting] = useState<ScoreRow | null>(null);

  const setOptionId = (id?: string) =>
    router.replace(id ? `/questionaries/option-scores?optionId=${id}` : "/questionaries/option-scores");

  // options for the chosen condition
  const { data: optionsData } = useQuery<{ getOptions: { items: { id: string; label: string }[] } }>(
    GET_OPTIONS,
    { variables: { filter: { conditionId: cascade.conditionId, pageSize: 200 } }, skip: !cascade.conditionId },
  );

  // selected option + its overrides
  const { data, loading, refetch } = useQuery<{ getOptionById: OptionScores }>(GET_OPTION_SCORES, {
    variables: { id: optionId },
    skip: !optionId,
    fetchPolicy: "cache-and-network",
  });
  const option = data?.getOptionById;

  // opened with ?optionId= (e.g. from the Options table) → fill the cascade from the
  // option, once per option (so changing the cascade afterwards isn't overwritten)
  const prefilledFor = useRef<string | null>(null);
  useEffect(() => {
    if (!option || prefilledFor.current === option.id) return;
    prefilledFor.current = option.id;
    if (cascade.conditionId === option.condition.id) return;
    const step = option.condition.step;
    setCascade({
      categoryId: step.assessment.category?.id,
      assessmentId: step.assessment.id,
      stepId: step.id,
      conditionId: option.condition.id,
    });
  }, [option, cascade.conditionId]);

  const rows = useMemo(() => (option ? toRows(option) : []), [option]);
  const taken = useMemo(() => {
    const sets: Record<ScoreKind, Set<string>> = { PRODUCT: new Set(), SERIES: new Set(), BRAND: new Set() };
    rows.forEach((r) => sets[r.kind].add(r.targetId));
    return sets;
  }, [rows]);

  const [removeMutation, { loading: removing }] = useMutation(
    KIND_META[deleting?.kind ?? "BRAND"].remove,
  );

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      await removeMutation({ variables: { id: deleting.id } });
      toast.success("Override deleted");
      setDeleting(null);
      refetch();
    } catch (err: any) {
      toast.error(err?.message || "Could not delete the override");
    }
  };

  return (
    <div>
      <PageHeader
        title="Option Scores"
        breadcrumbs={[{ label: "Questionaries" }, { label: "Option Scores" }]}
      />

      {/* ── pick the option ── */}
      <div className="mb-4 flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-5">
        <CascadeFilter
          value={cascade}
          levels={["category", "assessment", "step", "condition"]}
          onChange={(key, v) => {
            setCascade((prev) => ({ ...prev, [key]: v }));
            if (optionId) setOptionId(undefined);
          }}
        />
        <div className="sm:max-w-sm">
          <FilterSelect
            label="Option"
            value={optionId || undefined}
            onChange={(v) => setOptionId(v)}
            options={toOptions(optionsData?.getOptions?.items ?? [], (o) => o.id, (o) => o.label)}
            allLabel="Select option"
            disabled={!cascade.conditionId}
            disabledLabel="Pick condition"
          />
        </div>
      </div>

      {/* ── overrides of the selected option ── */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        {!optionId ? (
          <p className="p-10 text-center text-sm text-gray-400">
            Select an option above to manage its brand, series and product scores.
          </p>
        ) : loading && !option ? (
          <p className="p-10 text-center text-sm text-gray-400">Loading…</p>
        ) : !option ? (
          <p className="p-10 text-center text-sm text-gray-400">Option not found.</p>
        ) : (
          <>
            <div className="flex flex-col gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-semibold text-gray-900">{option.label}</h2>
                <p className="mt-0.5 text-sm text-gray-500">
                  {option.condition.step.assessment.name} › {option.condition.step.stepName} ›{" "}
                  {option.condition.title}
                </p>
                <p className="mt-1 text-sm text-gray-600">
                  Default score:{" "}
                  <span className="font-semibold">
                    {formatEffect(option.action, option.score, option.scoreType)}
                  </span>{" "}
                  · {rows.length} override{rows.length === 1 ? "" : "s"}
                </p>
              </div>
              <Button size="md" className="gap-2" onClick={() => setModal({ open: true })}>
                <Plus size={15} />
                Add Override
              </Button>
            </div>

            <TableScroll>
              <div className="min-w-[900px]">
                <Table>
                  <TableHeader>
                    <TableCell isHeader>Applies to</TableCell>
                    <TableCell isHeader>Name</TableCell>
                    <TableCell isHeader>Action</TableCell>
                    <TableCell isHeader>Score</TableCell>
                    <TableCell isHeader>Effect</TableCell>
                    <TableCell isHeader>Last Updated</TableCell>
                    <TableCell isHeader>Action</TableCell>
                  </TableHeader>
                  <TableBody>
                    {rows.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="py-12 text-center text-gray-400">
                          No overrides — every device uses the default score.
                        </TableCell>
                      </TableRow>
                    ) : (
                      rows.map((r) => (
                        <TableRow key={`${r.kind}-${r.id}`}>
                          <TableCell>
                            <Badge variant={KIND_BADGE[r.kind]} size="sm">
                              {KIND_META[r.kind].label}
                            </Badge>
                          </TableCell>
                          <TableCell className="font-medium text-gray-800">{r.targetName}</TableCell>
                          <TableCell className="text-gray-600">{r.action}</TableCell>
                          <TableCell className="text-gray-600">
                            {r.score} <span className="text-xs text-gray-400">{r.scoreType}</span>
                          </TableCell>
                          <TableCell className="font-semibold text-gray-800">
                            {formatEffect(r.action, r.score, r.scoreType)}
                          </TableCell>
                          <LastUpdatedCell entity="OPTION_SCORE" id={r.id} />
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                aria-label="Edit override"
                                onClick={() => setModal({ open: true, editing: r })}
                                className="h-8 w-8 border border-gray-200 text-gray-500 hover:border-[rgb(33,76,123)] hover:bg-blue-50 hover:text-[rgb(33,76,123)]"
                              >
                                <Pencil size={14} />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                aria-label="Delete override"
                                onClick={() => setDeleting(r)}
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
          </>
        )}
      </div>

      {option && (
        <OptionScoreModal
          open={modal.open}
          editing={modal.editing}
          onClose={() => setModal({ open: false })}
          onSaved={() => refetch()}
          optionId={option.id}
          categoryId={option.condition.step.assessment.category?.id}
          taken={taken}
        />
      )}

      <ConfirmDialog
        isOpen={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        title="Delete Override"
        description={
          deleting
            ? `Remove the ${KIND_META[deleting.kind].label.toLowerCase()} override for "${deleting.targetName}"? It will use the option's default score again.`
            : ""
        }
        confirmLabel="Delete"
        isLoading={removing}
      />
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <OptionScoresPage />
    </Suspense>
  );
}
