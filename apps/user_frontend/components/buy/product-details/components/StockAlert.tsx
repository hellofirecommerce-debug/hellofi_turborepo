import { CheckCircle2, XCircle } from "lucide-react";

interface Props {
  inStock: boolean;
  available: number;
}

const LOW_STOCK_THRESHOLD = 5;

export function StockAlert({ inStock, available }: Props) {
  if (!inStock) {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3">
        <XCircle size={18} className="shrink-0 text-red-500" />
        <div>
          <p className="text-sm font-semibold text-red-700">Currently out of stock</p>
          <p className="text-[11px] text-red-600/80">
            Try another storage or condition option above.
          </p>
        </div>
      </div>
    );
  }

  if (available <= LOW_STOCK_THRESHOLD) {
    return (
      <div className="rounded-2xl bg-hf-navy px-4 py-3.5 text-white">
        <div className="flex items-center justify-between gap-3">
          <p className="flex items-center gap-2 text-sm font-medium">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
            </span>
            Only{" "}
            <span className="font-semibold text-red-400">
              {available} {available === 1 ? "Unit" : "Units"}
            </span>{" "}
            Left in Stock
          </p>
          <span className="shrink-0 rounded-md bg-white px-2 py-0.5 text-[10px] font-semibold text-hf-navy">
            High Demand
          </span>
        </div>
        <p className="mt-1.5 text-[11px] text-white/60">
          Each unit is a single inspected device — once it&apos;s gone, it&apos;s gone.
        </p>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3">
      <CheckCircle2 size={18} className="shrink-0 text-success" />
      <p className="text-sm font-medium text-emerald-800">In stock — ready to ship</p>
    </div>
  );
}
