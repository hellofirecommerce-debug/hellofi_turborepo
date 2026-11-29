import Link from "next/link";
import { ArrowLeftRight, ChevronRight, Search } from "lucide-react";

export function ExchangeBanner() {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-sell-blue to-primary-light p-3 text-white sm:p-4">
      {/* decorative rings */}
      <div className="pointer-events-none absolute -right-10 -top-16 h-44 w-44 rounded-full border border-white/15" />
      <div className="pointer-events-none absolute -right-4 -top-8 h-28 w-28 rounded-full border border-white/10" />

      <div className="relative flex flex-col items-center text-center">
        <span className="rounded-full bg-white px-3 py-0.5 text-[10px] font-bold tracking-wide text-hf-navy">
          EXCHANGE AVAILABLE
        </span>
        <p className="mt-2 text-base font-semibold sm:text-lg">
          Get this for even less with{" "}
          <span className="text-white/75">Exchange</span>
        </p>
      </div>

      <div className="relative mt-3 grid grid-cols-2 gap-2 rounded-xl bg-white p-1.5">
        <Link
          href="/sell"
          className="flex items-center justify-center gap-1.5 rounded-lg bg-sell-blue px-2 py-2 text-[11px] font-medium text-white sm:text-xs"
        >
          <ArrowLeftRight size={14} className="shrink-0" />
          <span className="truncate">See how Exchange works</span>
          <ChevronRight size={14} className="hidden shrink-0 sm:block" />
        </Link>
        <Link
          href="/sell"
          className="flex items-center justify-center gap-1.5 rounded-lg border border-card-border bg-card-surface px-2 py-2 text-[11px] font-medium text-gray-700 sm:text-xs"
        >
          <Search size={14} className="shrink-0 text-sell-blue" />
          <span className="truncate">Search your device</span>
          <ChevronRight size={14} className="hidden shrink-0 sm:block" />
        </Link>
      </div>
    </div>
  );
}
