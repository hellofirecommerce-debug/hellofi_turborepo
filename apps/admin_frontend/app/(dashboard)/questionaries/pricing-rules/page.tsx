"use client";
import React from "react";
import { useQuery } from "@apollo/client/react";
import { useRouter } from "next/navigation";
import { Plus, X } from "lucide-react";
import { Button } from "@repo/ui";
import { PageHeader } from "../../../../components/ui/PageHeader";
import { useListState } from "../../../../lib/hooks/useListState";
import { PricingRuleTable } from "./components/PricingRuleTable";
import { GET_CONDITION_RULES } from "../../../../lib/graphql/queries/pricingRule.queries";
import { GET_CONDITIONS } from "../../../../lib/graphql/queries/condition.queries";
import {
  GET_ASSESSMENTS,
  GET_STEPS,
} from "../../../../lib/graphql/queries/assessment.queries";

const selectClass =
  "w-full h-9 px-3 text-sm border border-gray-300 rounded-md bg-white text-gray-900 focus:outline-none focus:ring-[3px] focus:border-[rgb(33,76,123)] focus:ring-[rgb(33,76,123)]/25";

export default function PricingRulesPage() {
  const router = useRouter();

  // table filter (only conditionId is sent to the backend)
  const [filter, setFilter] = useListState<any>("filter", { page: 1, pageSize: 20 });

  // UI-only cascade state
  const [assessmentId, setAssessmentId] = useListState("assessmentId", "");
  const [stepId, setStepId] = useListState("stepId", "");
  const [conditionId, setConditionId] = useListState("conditionId", "");

  const { data, loading } = useQuery<any>(GET_CONDITION_RULES, {
    variables: { filter },
    fetchPolicy: "cache-and-network",
  });

  const { data: assessmentData } = useQuery<any>(GET_ASSESSMENTS);
  const assessments = assessmentData?.getAssessments?.items ?? [];

  const { data: stepData, loading: stepsLoading } = useQuery<any>(GET_STEPS, {
    variables: { assessmentId },
    skip: !assessmentId,
  });
  const steps = assessmentId ? (stepData?.getSteps?.items ?? []) : [];

  const { data: condData, loading: condLoading } = useQuery<any>(
    GET_CONDITIONS,
    {
      variables: { filter: { stepId, pageSize: 500 } },
      skip: !stepId,
    },
  );
  const conditions = stepId ? (condData?.getConditions?.items ?? []) : [];

  const items = data?.getConditionRules?.items ?? [];
  const total = data?.getConditionRules?.total ?? 0;

  const applyCondition = (id: string) => {
    setConditionId(id);
    setFilter((p: any) => ({ ...p, conditionId: id || undefined, page: 1 }));
  };

  const clearFilters = () => {
    setAssessmentId("");
    setStepId("");
    setConditionId("");
    setFilter((p: any) => ({ ...p, conditionId: undefined, page: 1 }));
  };

  const hasFilter = !!assessmentId || !!stepId || !!conditionId;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Pricing Rules"
        breadcrumbs={[{ label: "Selling" }, { label: "Pricing Rules" }]}
      />

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-gray-800">Filter rules</h3>
          {hasFilter && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700"
            >
              <X size={13} /> Clear
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-gray-600">
              Assessment
            </label>
            <select
              value={assessmentId}
              onChange={(e) => {
                setAssessmentId(e.target.value);
                setStepId("");
                applyCondition("");
              }}
              className={selectClass}
            >
              <option value="">All assessments</option>
              {assessments.map((a: any) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                  {a.category?.name ? ` — ${a.category.name}` : ""}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-gray-600">Step</label>
            <select
              value={stepId}
              onChange={(e) => {
                setStepId(e.target.value);
                applyCondition("");
              }}
              disabled={!assessmentId}
              className={`${selectClass} ${!assessmentId ? "opacity-60 bg-gray-50" : ""}`}
            >
              <option value="">
                {!assessmentId
                  ? "Select assessment first"
                  : stepsLoading
                    ? "Loading steps..."
                    : "All steps"}
              </option>
              {steps.map((s: any) => (
                <option key={s.id} value={s.id}>
                  {s.stepNumber ? `${s.stepNumber}. ` : ""}
                  {s.stepName}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-gray-600">
              Condition
            </label>
            <select
              value={conditionId}
              onChange={(e) => applyCondition(e.target.value)}
              disabled={!stepId}
              className={`${selectClass} ${!stepId ? "opacity-60 bg-gray-50" : ""}`}
            >
              <option value="">
                {!stepId
                  ? "Select step first"
                  : condLoading
                    ? "Loading conditions..."
                    : "All conditions"}
              </option>
              {conditions.map((c: any) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <div>
            <h2 className="text-base font-semibold text-gray-900">
              All Pricing Rules
            </h2>
            <p className="text-sm text-gray-500 mt-0.5">{total} total rules</p>
          </div>
          <Button
            size="md"
            className="gap-2"
            onClick={() => router.push("/questionaries/pricing-rules/create")}
          >
            <Plus size={15} />
            Add Rule
          </Button>
        </div>

        <PricingRuleTable
          data={items}
          loading={loading}
          onEdit={(id) =>
            router.push(`/questionaries/pricing-rules/edit/${id}`)
          }
        />
      </div>
    </div>
  );
}
