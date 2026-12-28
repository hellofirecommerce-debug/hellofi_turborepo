// Date filter of the admin order lists (selling + buying), in Indian time.
import { throwInputError } from "./error";

const IST_MS = 5.5 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export interface OrderDateFilter {
  dateFilter?:
    | "ALL_TIME"
    | "THIS_MONTH"
    | "LAST_MONTH"
    | "LAST_3_MONTHS"
    | "YEAR"
    | "MONTH_YEAR"
    | "DAY"
    | "CUSTOM"
    | null;
  startDate?: string | null; // YYYY-MM-DD (DAY / CUSTOM)
  endDate?: string | null; // YYYY-MM-DD (CUSTOM)
  year?: number | null;
  month?: number | null; // 1-12
}

// ---------- IST date helpers (all ranges are [gte, lt) ) ----------
const istNow = () => new Date(Date.now() + IST_MS);

const monthRange = (year: number, month0: number) => ({
  gte: new Date(Date.UTC(year, month0, 1) - IST_MS),
  lt: new Date(Date.UTC(year, month0 + 1, 1) - IST_MS),
});

const dayStart = (iso: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) throwInputError("Invalid date");
  return new Date(`${iso}T00:00:00Z`).getTime() - IST_MS;
};

export function resolveRange(f: OrderDateFilter) {
  const now = istNow();
  const y = now.getUTCFullYear();
  const m = now.getUTCMonth();

  switch (f.dateFilter) {
    case "THIS_MONTH":
      return monthRange(y, m);

    case "LAST_MONTH":
      return monthRange(y, m - 1);

    case "LAST_3_MONTHS": // this month + the 2 months before it
      return { gte: monthRange(y, m - 2).gte, lt: monthRange(y, m).lt };

    case "YEAR": {
      if (!f.year) return throwInputError("Please choose a year");
      return {
        gte: new Date(Date.UTC(f.year, 0, 1) - IST_MS),
        lt: new Date(Date.UTC(f.year + 1, 0, 1) - IST_MS),
      };
    }

    case "MONTH_YEAR": {
      if (!f.year || !f.month)
        return throwInputError("Please choose a month and year");
      if (f.month < 1 || f.month > 12) throwInputError("Invalid month");
      return monthRange(f.year, f.month - 1);
    }

    case "DAY": {
      if (!f.startDate) return throwInputError("Please choose a date");
      const start = dayStart(f.startDate);
      return { gte: new Date(start), lt: new Date(start + DAY_MS) };
    }

    case "CUSTOM": {
      if (!f.startDate || !f.endDate) {
        return throwInputError("Please choose both a start date and an end date");
      }
      const start = dayStart(f.startDate);
      const end = dayStart(f.endDate);
      if (end < start) throwInputError("End date cannot be before start date");
      return { gte: new Date(start), lt: new Date(end + DAY_MS) }; // end date included
    }

    default: // ALL_TIME or nothing selected
      return undefined;
  }
}
