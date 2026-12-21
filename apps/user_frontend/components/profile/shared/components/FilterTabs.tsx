import type { MyOrdersFilter } from "../../../../lib/types/profile.types";

const TABS: { value: MyOrdersFilter; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "ACTIVE", label: "Active" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
];

interface Props {
  value: MyOrdersFilter;
  onChange: (value: MyOrdersFilter) => void;
}

export function FilterTabs({ value, onChange }: Props) {
  return (
    <div className="scrollbar-hide -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      {TABS.map((t) => (
        <button
          key={t.value}
          type="button"
          aria-pressed={value === t.value}
          onClick={() => onChange(t.value)}
          className={`shrink-0 cursor-pointer rounded-full px-5 py-2 text-xs font-medium transition sm:text-sm ${
            value === t.value
              ? "bg-sell-blue text-white"
              : "bg-[#DCE8FF] text-gray-700 hover:bg-[#CBDCFD]"
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}
