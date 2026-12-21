"use client";

import { useMemo, useState } from "react";
import { ArrowRight, Store, Truck } from "lucide-react";
import type { AreaInfo, PickupMethod, ScheduleDraft } from "../types";
import DateSlotPicker, {
  SLOTS,
  buildDates,
  firstOpenDate,
  slotOpen,
} from "./DateSlotPicker";

interface Props {
  area: AreaInfo; // from the pincode check made when the address was confirmed
  initial: ScheduleDraft | null; // what the user chose earlier (page state)
  onConfirm: (schedule: ScheduleDraft) => void;
}

export default function SchedulePickupStep({
  area,
  initial,
  onConfirm,
}: Props) {
  const dates = useMemo(buildDates, []);

  const available = (m: PickupMethod) =>
    m === "DOORSTEP" ? area.serviceable : area.isDropToOfficeAvailable;

  // saved date is only usable if it is still inside the 7-day window
  const savedDateValid =
    !!initial?.date && dates.some((d) => d.iso === initial.date);

  const [method, setMethod] = useState<PickupMethod | null>(() => {
    if (initial?.method && available(initial.method)) return initial.method;
    if (area.serviceable) return "DOORSTEP";
    if (area.isDropToOfficeAvailable) return "DROP_TO_OFFICE";
    return null;
  });

  const [date, setDate] = useState<string>(() => {
    if (savedDateValid && initial?.date) return initial.date;
    return firstOpenDate();
  });

  const [slot, setSlot] = useState<string | null>(() => {
    if (!savedDateValid || !initial?.date) return null;
    const saved = SLOTS.find((s) => s.label === initial.slot);
    if (!saved) return null;
    const isToday = initial.date === dates[0]?.iso;
    return slotOpen(isToday, saved.start) ? saved.label : null;
  });

  const methods = [
    {
      id: "DOORSTEP" as PickupMethod,
      title: "Doorstep Pickup",
      tag: "FREE",
      icon: Truck,
      enabled: area.serviceable,
    },
    {
      id: "DROP_TO_OFFICE" as PickupMethod,
      title: "Store Drop-off",
      tag: null,
      icon: Store,
      enabled: area.isDropToOfficeAvailable,
    },
  ];

  const pickDate = (iso: string) => {
    setDate(iso);
    setSlot(null);
  };

  const handleConfirm = () => {
    if (!method || !date || !slot) return;
    onConfirm({ method, date, slot });
  };

  return (
    <div className="flex min-w-0 flex-col gap-5">
      {/* Method */}
      <div className="grid grid-cols-1 gap-2.5">
        {methods.map(({ id, title, tag, icon: Icon, enabled }) => {
          const selected = method === id;
          return (
            <button
              key={id}
              type="button"
              disabled={!enabled}
              onClick={() => {
                setMethod(id);
                setSlot(null);
              }}
              className={`flex items-center gap-3 rounded-lg border px-4 py-3 text-left transition ${
                selected
                  ? "border-[#0066FF] bg-[#EEF3FF]"
                  : "border-gray-200 bg-white hover:border-gray-300"
              } ${!enabled ? "cursor-not-allowed opacity-50" : ""}`}
            >
              <Icon
                size={20}
                className={`shrink-0 ${selected ? "text-[#0066FF]" : "text-gray-500"}`}
              />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold text-gray-900">
                  {title}
                </span>
                {!enabled && (
                  <span className="block text-[11px] text-gray-500">
                    Not available for your pincode
                  </span>
                )}
              </span>
              {enabled && tag && (
                <span className="shrink-0 rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-600">
                  {tag}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {method && (
        <DateSlotPicker
          date={date}
          slot={slot}
          onDate={pickDate}
          onSlot={setSlot}
        />
      )}

      <button
        type="button"
        disabled={!method || !date || !slot}
        onClick={handleConfirm}
        className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#0066FF] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-500/30 transition hover:bg-[#0057D9] disabled:cursor-not-allowed disabled:opacity-50"
      >
        Confirm Pickup
        <ArrowRight size={14} />
      </button>
    </div>
  );
}
