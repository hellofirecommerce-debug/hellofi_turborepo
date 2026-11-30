"use client";
import React from "react";
import { Label } from "@repo/ui";

export const selectClass =
  "w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white text-gray-900 focus:outline-none focus:ring-[3px] focus:border-[rgb(33,76,123)] focus:ring-[rgb(33,76,123)]/25";

export interface SelectOption {
  value: string;
  label: string;
}

interface Props {
  label: string;
  value?: string;
  /** "" is reported as undefined */
  onChange: (value: string | undefined) => void;
  options: SelectOption[];
  /** first option, e.g. "All Brands"; omit for no "all" option */
  allLabel?: string;
  disabled?: boolean;
  /** placeholder shown while disabled, e.g. "Select category first" */
  disabledLabel?: string;
  className?: string;
}

/** Label + native select used in every admin filter panel. */
export const FilterSelect: React.FC<Props> = ({
  label,
  value,
  onChange,
  options,
  allLabel,
  disabled,
  disabledLabel,
  className = "",
}) => (
  <div className="flex flex-col gap-1.5">
    <Label>{label}</Label>
    <select
      title={label}
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value || undefined)}
      disabled={disabled}
      className={`${selectClass} ${disabled ? "opacity-50 cursor-not-allowed" : ""} ${className}`}
    >
      {allLabel !== undefined && (
        <option value="">{disabled && disabledLabel ? disabledLabel : allLabel}</option>
      )}
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  </div>
);

/** [{ id, name }] → select options */
export const toOptions = <T,>(
  items: T[],
  value: (item: T) => string,
  label: (item: T) => string,
): SelectOption[] => items.map((i) => ({ value: value(i), label: label(i) }));
