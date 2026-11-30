"use client";
import React, { useState } from "react";
import { Filter, X } from "lucide-react";
import { Button } from "@repo/ui";
import { SearchInput } from "./SearchInput";

interface Props {
  search: {
    value?: string;
    onChange: (value: string | undefined) => void;
    placeholder: string;
  };
  /** any filter (incl. search) applied → show Reset */
  hasActiveFilters: boolean;
  /** a panel filter applied → dot on the Filter button (defaults to hasActiveFilters) */
  panelActive?: boolean;
  onReset: () => void;
  /** extra buttons before the Filter toggle (e.g. a date picker) */
  actions?: React.ReactNode;
  /** grid classes for the panel, e.g. "sm:grid-cols-2 lg:grid-cols-4" */
  columns?: string;
  defaultOpen?: boolean;
  /** the panel's fields */
  children: React.ReactNode;
}

/** Search + Reset + Filter toggle, with a collapsible panel of fields. */
export const FilterBar: React.FC<Props> = ({
  search,
  hasActiveFilters,
  panelActive = hasActiveFilters,
  onReset,
  actions,
  columns = "sm:grid-cols-2",
  defaultOpen = false,
  children,
}) => {
  const [open, setOpen] = useState(defaultOpen);
  const showReset = hasActiveFilters || !!search.value;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <SearchInput {...search} className="w-full sm:max-w-sm" />

        <div className="flex items-center justify-between sm:justify-end gap-2">
          {showReset && (
            <Button
              variant="ghost"
              size="md"
              onClick={onReset}
              className="gap-1.5 text-red-500 border border-red-200 hover:bg-red-50 hover:text-red-500"
            >
              <X size={14} />
              Reset
            </Button>
          )}
          {actions}
          <Button
            variant={open ? "default" : "outline"}
            size="md"
            onClick={() => setOpen((p) => !p)}
            className="gap-2"
          >
            <Filter size={15} />
            Filter
            {panelActive && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
          </Button>
        </div>
      </div>

      {open && (
        <div
          className={`grid grid-cols-1 ${columns} gap-4 p-4 bg-gray-50 rounded-xl border border-gray-200`}
        >
          {children}
        </div>
      )}
    </div>
  );
};
