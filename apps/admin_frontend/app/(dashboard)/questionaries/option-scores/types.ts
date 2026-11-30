// Option Scores page — brand / series / product overrides of an option's score.
import {
  CREATE_BRAND_SCORE,
  CREATE_PRODUCT_SCORE,
  CREATE_SERIES_SCORE,
  DELETE_BRAND_SCORE,
  DELETE_PRODUCT_SCORE,
  DELETE_SERIES_SCORE,
  UPDATE_BRAND_SCORE,
  UPDATE_PRODUCT_SCORE,
  UPDATE_SERIES_SCORE,
} from "../../../../lib/graphql/mutations/pricingRule.mutations";

export type ScoreKind = "BRAND" | "SERIES" | "PRODUCT";
export type ScoreAction = "NONE" | "INCREMENT" | "DECREMENT" | "REDIRECT";
export type ScoreType = "PER" | "RUPPEE" | "MUL";

export const ACTIONS: ScoreAction[] = ["NONE", "INCREMENT", "DECREMENT", "REDIRECT"];
export const SCORE_TYPES: { value: ScoreType; label: string }[] = [
  { value: "PER", label: "Percent (%)" },
  { value: "RUPPEE", label: "Rupees (₹)" },
  { value: "MUL", label: "Multiplier (×)" },
];

interface ScoreFields {
  id: string;
  score: number;
  scoreType: ScoreType;
  action: ScoreAction;
}

export interface OptionScores {
  id: string;
  label: string;
  action: ScoreAction;
  score: number;
  scoreType: ScoreType;
  condition: {
    id: string;
    title: string;
    step: {
      id: string;
      stepName: string;
      assessment: { id: string; name: string; category?: { id: string; name: string } | null };
    };
  };
  brandScores: (ScoreFields & { brandId: string; brandName?: string | null })[];
  seriesScores: (ScoreFields & { seriesId: string; seriesName?: string | null })[];
  productScores: (ScoreFields & { productId: string; productName?: string | null })[];
}

/** one table row, whatever the override targets */
export interface ScoreRow extends ScoreFields {
  kind: ScoreKind;
  targetId: string;
  targetName: string;
}

export function toRows(o: OptionScores): ScoreRow[] {
  const pick = (r: ScoreFields) => ({ id: r.id, score: r.score, scoreType: r.scoreType, action: r.action });
  return [
    ...o.productScores.map((r) => ({ ...pick(r), kind: "PRODUCT" as const, targetId: r.productId, targetName: r.productName || r.productId })),
    ...o.seriesScores.map((r) => ({ ...pick(r), kind: "SERIES" as const, targetId: r.seriesId, targetName: r.seriesName || r.seriesId })),
    ...o.brandScores.map((r) => ({ ...pick(r), kind: "BRAND" as const, targetId: r.brandId, targetName: r.brandName || r.brandId })),
  ];
}

/** "+10%", "−₹500", "×2", "No change" */
export function formatEffect(action: ScoreAction, score: number, type: ScoreType) {
  if (action === "NONE") return "No change";
  if (action === "REDIRECT") return "Redirect";
  const sign = action === "DECREMENT" ? "−" : "+";
  if (type === "MUL") return `×${score}`;
  if (type === "RUPPEE") return `${sign}₹${score.toLocaleString("en-IN")}`;
  return `${sign}${score}%`;
}

// per kind: label, the id/name keys the API expects, and its mutations
export const KIND_META: Record<
  ScoreKind,
  { label: string; idKey: string; nameKey: string; create: any; update: any; remove: any }
> = {
  PRODUCT: { label: "Product", idKey: "productId", nameKey: "productName", create: CREATE_PRODUCT_SCORE, update: UPDATE_PRODUCT_SCORE, remove: DELETE_PRODUCT_SCORE },
  SERIES: { label: "Series", idKey: "seriesId", nameKey: "seriesName", create: CREATE_SERIES_SCORE, update: UPDATE_SERIES_SCORE, remove: DELETE_SERIES_SCORE },
  BRAND: { label: "Brand", idKey: "brandId", nameKey: "brandName", create: CREATE_BRAND_SCORE, update: UPDATE_BRAND_SCORE, remove: DELETE_BRAND_SCORE },
};
