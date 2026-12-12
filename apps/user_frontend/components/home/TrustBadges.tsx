import { CircleCheck } from "lucide-react";

const BADGES = ["Verified Devices", "Instant Pricing", "Free Exchange"];

// Hero trust points as small cards:
// 2 columns on phones, 3 in a row on tablets (full-width hero),
// back to 2 columns on desktop where the text column is narrow
export function TrustBadges() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2.5 sm:gap-3 w-full">
      {BADGES.map((label, i) => (
        <div
          key={label}
          className={`flex items-center gap-2 sm:gap-2.5 rounded-2xl border border-card-border bg-card-surface px-3 py-3 sm:px-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.05)] ${
            // odd one out spans the full row on phones
            i === BADGES.length - 1 ? "col-span-2 sm:col-span-1 lg:col-span-2" : ""
          }`}
        >
          <CircleCheck
            size={20}
            strokeWidth={2.25}
            className="shrink-0 text-success"
            aria-hidden="true"
          />
          <span className="text-[13px] sm:text-sm font-bold text-hf-title leading-tight whitespace-nowrap">
            {label}
          </span>
        </div>
      ))}
    </div>
  );
}
