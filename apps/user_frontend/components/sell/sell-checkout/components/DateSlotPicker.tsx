"use client";
// Date + time slot of a pickup or store visit (sell checkout and rescheduling).
import { useMemo } from "react";

// keep in sync with backend lib/constants/pickup.ts
export const SLOTS = [
  { label: "09:00 AM - 12:00 PM", start: 9 },
  { label: "12:00 PM - 03:00 PM", start: 12 },
  { label: "03:00 PM - 06:00 PM", start: 15 },
  { label: "06:00 PM - 09:00 PM", start: 18 },
];
const DAYS = 7;
const BUFFER_HOURS = 2;

const istNow = () => new Date(Date.now() + 5.5 * 60 * 60 * 1000);

export const slotOpen = (isToday: boolean, start: number) =>
  !isToday || start >= istNow().getUTCHours() + BUFFER_HOURS;

export function buildDates() {
  const base = istNow();
  return Array.from({ length: DAYS }, (_, i) => {
    const d = new Date(
      Date.UTC(
        base.getUTCFullYear(),
        base.getUTCMonth(),
        base.getUTCDate() + i,
      ),
    );
    return {
      iso: d.toISOString().slice(0, 10),
      day:
        i === 0
          ? "Today"
          : d.toLocaleDateString("en-IN", {
              weekday: "short",
              timeZone: "UTC",
            }),
      label: d.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        timeZone: "UTC",
      }),
    };
  });
}

/** today, or tomorrow when today's last slot is gone */
export function firstOpenDate() {
  const dates = buildDates();
  const todayHasSlot = SLOTS.some((s) => slotOpen(true, s.start));
  return (todayHasSlot ? dates[0] : dates[1])?.iso ?? "";
}

interface Props {
  date: string; // YYYY-MM-DD
  slot: string | null;
  onDate: (iso: string) => void;
  onSlot: (slot: string) => void;
  /** narrow containers (modals): always scroll the days instead of a 7-column grid */
  scrollDates?: boolean;
}

export default function DateSlotPicker({
  date,
  slot,
  onDate,
  onSlot,
  scrollDates = false,
}: Props) {
  const dates = useMemo(buildDates, []);
  const isToday = date === dates[0]?.iso;
  const todayHasSlot = SLOTS.some((s) => slotOpen(true, s.start));

  return (
    <div className="flex min-w-0 flex-col gap-5">
      {/* Date */}
      <div className="min-w-0">
        {todayHasSlot && (
          <span className="mb-2 inline-block rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-700">
            Fast Pickup Today
          </span>
        )}
        <p className="mb-2 text-xs font-semibold text-gray-700">
          Select Date
        </p>
        <div className={`-mx-1 flex snap-x gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
          scrollDates ? "" : "sm:grid sm:grid-cols-7 sm:overflow-visible"
        }`}>
          {dates.map((d, i) => {
            const hasSlot = i !== 0 || todayHasSlot;
            const selected = date === d.iso;
            return (
              <button
                key={d.iso}
                type="button"
                disabled={!hasSlot}
                onClick={() => onDate(d.iso)}
                className={`flex min-w-[68px] shrink-0 snap-start flex-col items-center rounded-lg border px-2 py-2.5 transition ${scrollDates ? "" : "sm:min-w-0"} ${
                  selected
                    ? "border-[#0066FF] bg-[#FFF9E6]"
                    : "border-gray-200 bg-white hover:border-gray-300"
                } ${!hasSlot ? "cursor-not-allowed opacity-40" : ""}`}
              >
                <span className="text-[10px] text-gray-500">{d.day}</span>
                <span className="whitespace-nowrap text-[11px] font-bold text-gray-900">
                  {d.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Slot */}
      <div>
        <p className="mb-2 text-xs font-semibold text-gray-700">
          Select Time Slot
        </p>
        <div className="grid grid-cols-2 gap-2">
          {SLOTS.map((s) => {
            const open = slotOpen(isToday, s.start);
            const selected = slot === s.label;
            return (
              <button
                key={s.label}
                type="button"
                disabled={!open}
                onClick={() => onSlot(s.label)}
                className={`rounded-lg border px-2 py-3 text-center text-[11px] font-semibold leading-tight transition sm:text-xs ${
                  selected
                    ? "border-[#0066FF] bg-[#EEF3FF] text-[#0066FF]"
                    : "border-gray-200 bg-white text-gray-700 hover:border-gray-300"
                } ${!open ? "cursor-not-allowed opacity-40" : ""}`}
              >
                {s.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
