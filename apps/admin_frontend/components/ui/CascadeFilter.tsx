"use client";
import React from "react";
import { useQuery } from "@apollo/client/react";
import { GET_CATEGORIES } from "../../lib/graphql/queries/category.queries";
import { GET_ASSESSMENTS, GET_STEPS } from "../../lib/graphql/queries/assessment.queries";
import { GET_CONDITIONS } from "../../lib/graphql/queries/condition.queries";
import { FilterSelect, toOptions } from "../filters/FilterSelect";

interface FilterValue {
  categoryId?: string;
  assessmentId?: string;
  stepId?: string;
  conditionId?: string;
}

type Level = "category" | "assessment" | "step" | "condition";

interface Props {
  value: FilterValue;
  onChange: (key: keyof FilterValue, value: string | undefined) => void;
  levels?: Level[];
}

// parent → child order; changing a level clears everything below it
const ORDER: (keyof FilterValue)[] = ["categoryId", "assessmentId", "stepId", "conditionId"];

export const CascadeFilter: React.FC<Props> = ({
  value,
  onChange,
  levels = ["category", "assessment", "step"],
}) => {
  const { data: catData } = useQuery<any>(GET_CATEGORIES);
  const { data: assessData } = useQuery<any>(GET_ASSESSMENTS, {
    variables: { categoryId: value.categoryId },
    skip: !value.categoryId,
  });
  const { data: stepData } = useQuery<any>(GET_STEPS, {
    variables: { assessmentId: value.assessmentId },
    skip: !value.assessmentId,
  });
  const { data: condData } = useQuery<any>(GET_CONDITIONS, {
    variables: { filter: { stepId: value.stepId, pageSize: 200 } },
    skip: !value.stepId,
  });

  const config: Record<
    Level,
    { key: keyof FilterValue; label: string; all: string; needs?: string; items: any[]; text: string }
  > = {
    category: { key: "categoryId", label: "Category", all: "All Categories", items: catData?.getCategories ?? [], text: "name" },
    assessment: { key: "assessmentId", label: "Assessment", all: "All Assessments", needs: "category", items: assessData?.getAssessments?.items ?? [], text: "name" },
    step: { key: "stepId", label: "Step", all: "All Steps", needs: "assessment", items: stepData?.getSteps?.items ?? [], text: "stepName" },
    condition: { key: "conditionId", label: "Condition", all: "All Conditions", needs: "step", items: condData?.getConditions?.items ?? [], text: "title" },
  };

  const select = (key: keyof FilterValue, v: string | undefined) => {
    onChange(key, v);
    ORDER.slice(ORDER.indexOf(key) + 1).forEach((k) => onChange(k, undefined));
  };

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {levels.map((level) => {
        const c = config[level];
        const parentKey = c.needs ? config[c.needs as Level].key : undefined;
        const disabled = !!parentKey && !value[parentKey];
        return (
          <FilterSelect
            key={level}
            label={c.label}
            value={value[c.key]}
            onChange={(v) => select(c.key, v)}
            options={toOptions(c.items, (i) => i.id, (i) => i[c.text])}
            allLabel={c.all}
            disabled={disabled}
            disabledLabel={`Pick ${c.needs}`}
          />
        );
      })}
    </div>
  );
};
