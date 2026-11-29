// lib/utlils/format.ts

/** ₹71,999 — Indian grouping, no decimals. Empty string for missing values. */
export function formatINR(value: number | string | null | undefined) {
  if (value === null || value === undefined || value === "") return "";
  const n = Number(value);
  if (Number.isNaN(n)) return "";
  return `₹${Math.round(n).toLocaleString("en-IN")}`;
}
