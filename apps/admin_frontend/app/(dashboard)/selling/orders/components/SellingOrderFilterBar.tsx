"use client";
import React from "react";
import { Button } from "@repo/ui";
import { SearchInput } from "../../../../../components/filters/SearchInput";
import { OrderFilterState, TimelineStatusOption } from "../types";
import {
  FilterField as Field,
  OrderDateChip,
  OrderDateFields,
  selectClass,
} from "../../../../../components/filters/OrderDateFilter";

interface Props {
  value: OrderFilterState; // applied filter (lives in the page)
  cities: string[];
  statuses: TimelineStatusOption[];
  onChange: (patch: Partial<OrderFilterState>) => void;
  onClear: () => void;
}

export const SellingOrderFilterBar: React.FC<Props> = ({
  value,
  cities,
  statuses,
  onChange,
  onClear,
}) => {
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* row 1 */}
        <Field label="Order No">
          <SearchInput
            value={value.orderNo}
            onChange={(v) => onChange({ orderNo: v ?? "" })}
            placeholder="Search by order no..."
          />
        </Field>
        <Field label="Product Name">
          <SearchInput
            value={value.productName}
            onChange={(v) => onChange({ productName: v ?? "" })}
            placeholder="Search by product name..."
          />
        </Field>
        <Field label="Customer">
          <SearchInput
            value={value.customer}
            onChange={(v) => onChange({ customer: v ?? "" })}
            placeholder="Name or number..."
          />
        </Field>
        <Field label="Status">
          <select
            title="status"
            value={value.timelineStatus}
            onChange={(e) => onChange({ timelineStatus: e.target.value })}
            className={selectClass}
          >
            <option value="">All Statuses</option>
            {statuses.map((s) => (
              <option key={s.status} value={s.status}>
                {s.label}
              </option>
            ))}
          </select>
        </Field>

        {/* row 2 */}
        <Field label="City">
          <select
            title="city"
            value={value.city}
            onChange={(e) => onChange({ city: e.target.value })}
            className={selectClass}
          >
            <option value="">All Cities</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Pending Orders">
          <select
            title="fulfilment"
            value={value.fulfilment}
            onChange={(e) =>
              onChange({
                fulfilment: e.target.value as OrderFilterState["fulfilment"],
              })
            }
            className={selectClass}
          >
            <option value="ALL">All Orders</option>
            <option value="PENDING">Pending Orders</option>
            <option value="FULFILLED">Fulfilled Orders</option>
          </select>
        </Field>
        <OrderDateFields value={value} onChange={onChange} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-h-8">
          <OrderDateChip value={value} onChange={onChange} />
        </div>
        <Button
          type="button"
          variant="outline"
          size="md"
          onClick={onClear}
          className="h-9 px-4 text-sm"
        >
          Clear Filters
        </Button>
      </div>
    </div>
  );
};
