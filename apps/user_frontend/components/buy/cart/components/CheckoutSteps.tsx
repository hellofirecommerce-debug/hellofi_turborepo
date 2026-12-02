import { Check } from "lucide-react";

const DEFAULT_STEPS = ["Cart", "Address", "Payment"];

/** Cart → Address → Payment progress (current = 0-based step) */
export function CheckoutSteps({
  current,
  steps: STEPS = DEFAULT_STEPS,
}: {
  current: number;
  /** labels, e.g. ["Address", "Payment", "Confirmation"] on the order summary */
  steps?: string[];
}) {
  return (
    <ol className="flex items-center gap-2" aria-label="Checkout progress">
      {STEPS.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={label} className="flex flex-1 items-center gap-2 last:flex-none">
            <div className="flex flex-col items-center gap-1">
              <span
                aria-current={active ? "step" : undefined}
                className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                  done || active
                    ? "bg-sell-blue text-white"
                    : "border border-gray-300 bg-white text-gray-400"
                }`}
              >
                {done ? <Check size={14} /> : i + 1}
              </span>
              <span
                className={`text-[10px] font-semibold uppercase tracking-wide ${
                  done || active ? "text-sell-blue" : "text-gray-400"
                }`}
              >
                {label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <span className={`mb-4 h-0.5 flex-1 rounded ${done ? "bg-sell-blue" : "bg-gray-200"}`} />
            )}
          </li>
        );
      })}
    </ol>
  );
}
