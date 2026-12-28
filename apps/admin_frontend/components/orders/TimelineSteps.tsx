import React from "react";
import { Check } from "lucide-react";

export interface TimelineStep {
  status: string;
  label: string;
  position: number;
  state: "DONE" | "CURRENT" | "NEXT" | "LOCKED";
}

/** the steps of an order: done, current, next and the ones still locked */
export const TimelineSteps: React.FC<{ steps: TimelineStep[] }> = ({
  steps,
}) => (
  <ol className="flex flex-col gap-2">
    {steps.map((s) => (
      <li key={s.status} className="flex items-center gap-2 text-sm">
        <span
          className={`flex h-5 w-5 items-center justify-center rounded-full border text-[10px] ${
            s.state === "DONE" || s.state === "CURRENT"
              ? "border-[rgb(33,76,123)] bg-[rgb(33,76,123)] text-white"
              : s.state === "NEXT"
                ? "border-[rgb(33,76,123)] text-[rgb(33,76,123)]"
                : "border-gray-300 text-gray-300"
          }`}
        >
          {s.state === "DONE" || s.state === "CURRENT" ? (
            <Check size={11} />
          ) : (
            s.position
          )}
        </span>
        <span
          className={s.state === "LOCKED" ? "text-gray-400" : "text-gray-800"}
        >
          {s.label}
        </span>
        {s.state === "CURRENT" && (
          <span className="rounded bg-blue-50 px-1.5 text-[10px] font-semibold text-[rgb(33,76,123)]">
            CURRENT
          </span>
        )}
        {s.state === "NEXT" && (
          <span className="rounded bg-green-50 px-1.5 text-[10px] font-semibold text-green-700">
            NEXT
          </span>
        )}
      </li>
    ))}
  </ol>
);
