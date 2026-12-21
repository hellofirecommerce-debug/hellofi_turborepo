import { Check } from "lucide-react";
import type { TrackingStep } from "../../../../lib/types/profile.types";
import { formatDate } from "../../../../lib/utlils/date";

interface Props {
  steps: TrackingStep[];
  showDates?: boolean;
}

/** row of circles joined by a line; the last step turns green when reached */
export function ProgressTracker({ steps, showDates = false }: Props) {
  if (steps.length === 0) return null;
  return (
    <ol className="flex w-full">
      {steps.map((s, i) => {
        const finished = s.done && i === steps.length - 1;
        const circle = finished
          ? "border-[#006C49] bg-[#006C49] text-white"
          : s.done
            ? "border-sell-blue bg-sell-blue text-white"
            : "border-[#C2C6D8] bg-white";
        const text = finished
          ? "text-[#006C49]"
          : s.done
            ? "text-sell-blue"
            : "text-gray-500";
        return (
          <li
            key={s.key}
            aria-current={s.current ? "step" : undefined}
            className="relative flex min-w-0 flex-1 flex-col items-center text-center"
          >
            {i > 0 && (
              <span
                aria-hidden
                className={`absolute right-1/2 top-[11px] h-0.5 w-full ${
                  s.done ? "bg-sell-blue/40" : "bg-[#E3E8F4]"
                }`}
              />
            )}
            <span
              className={`relative z-10 flex h-6 w-6 items-center justify-center rounded-full border-2 ${circle} ${
                s.current && !finished ? "ring-4 ring-sell-blue/15" : ""
              }`}
            >
              {s.done && <Check size={13} strokeWidth={3} />}
            </span>
            <span
              className={`mt-2 px-1 text-[11px] font-semibold leading-tight sm:text-xs ${text}`}
            >
              {s.label}
            </span>
            {showDates && s.date && (
              <span className="mt-0.5 px-1 text-[10px] text-gray-500">
                {formatDate(s.date)}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
