// Date filter of the order lists (selling + buying).
export type DateFilterOption =
  | "ALL_TIME"
  | "THIS_MONTH"
  | "LAST_MONTH"
  | "LAST_3_MONTHS"
  | "YEAR"
  | "MONTH_YEAR"
  | "DAY"
  | "CUSTOM";

// strings, so the inputs stay simple
export interface OrderDateFilterState {
  dateFilter: DateFilterOption;
  year: string;
  month: string; // 1-12
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
}

export const DEFAULT_DATE_FILTER: OrderDateFilterState = {
  dateFilter: "THIS_MONTH",
  year: String(new Date().getFullYear()),
  month: String(new Date().getMonth() + 1),
  startDate: "",
  endDate: "",
};

export const DATE_FILTER_OPTIONS = [
  { value: "ALL_TIME", label: "All Time" },
  { value: "THIS_MONTH", label: "This Month" },
  { value: "LAST_MONTH", label: "Last Month" },
  { value: "LAST_3_MONTHS", label: "Last 3 Months" },
  { value: "YEAR", label: "Filter by Year" },
  { value: "MONTH_YEAR", label: "Filter by Month & Year" },
  { value: "DAY", label: "Filter by Day" },
  { value: "CUSTOM", label: "Custom Date Range" },
] as const;

export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** the date part of the GraphQL filter */
export function dateVariables(f: OrderDateFilterState) {
  const filter: Record<string, unknown> = { dateFilter: f.dateFilter };
  if (f.dateFilter === "YEAR") filter.year = Number(f.year);
  if (f.dateFilter === "MONTH_YEAR") {
    filter.year = Number(f.year);
    filter.month = Number(f.month);
  }
  if (f.dateFilter === "DAY") filter.startDate = f.startDate;
  if (f.dateFilter === "CUSTOM") {
    filter.startDate = f.startDate;
    filter.endDate = f.endDate;
  }
  return filter;
}

// "This Month (November 2026)" for the chip
export function dateFilterLabel(f: OrderDateFilterState) {
  const now = new Date();
  switch (f.dateFilter) {
    case "THIS_MONTH":
      return `This Month (${MONTHS[now.getMonth()]} ${now.getFullYear()})`;
    case "LAST_MONTH": {
      const d = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      return `Last Month (${MONTHS[d.getMonth()]} ${d.getFullYear()})`;
    }
    case "LAST_3_MONTHS":
      return "Last 3 Months";
    case "YEAR":
      return `Year ${f.year}`;
    case "MONTH_YEAR":
      return `${MONTHS[Number(f.month) - 1]} ${f.year}`;
    case "DAY":
      return `Day ${f.startDate}`;
    case "CUSTOM":
      return `${f.startDate} → ${f.endDate}`;
    default:
      return "";
  }
}
