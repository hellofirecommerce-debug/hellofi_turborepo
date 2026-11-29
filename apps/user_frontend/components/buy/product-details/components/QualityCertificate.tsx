import { CheckCircle2, ShieldCheck } from "lucide-react";
import { QUALITY_CHECKS } from "../../../../lib/content/product-details/productDetails.content";

interface Props {
  batteryCapacity?: string | null;
}

export function QualityCertificate({ batteryCapacity }: Props) {
  return (
    <div className="rounded-2xl border border-primary-light/30 bg-hf-card-bg/60 p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-200 bg-white text-success">
          <ShieldCheck size={20} />
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-bold text-hf-title sm:text-base">
              HelloFi Quality Certificate
            </h3>
            <span className="rounded bg-success px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-white">
              Verified
            </span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-gray-600 sm:text-[13px]">
            This device has passed our rigorous{" "}
            <span className="font-semibold text-sell-blue">40-point inspection</span> by
            certified technicians. Battery health, display, cameras, and all hardware
            functions tested and verified.
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {QUALITY_CHECKS.map((check) => (
          <span
            key={check}
            className="inline-flex items-center gap-1.5 rounded-full border border-primary-light/30 bg-white px-2.5 py-1 text-[10px] font-medium text-primary sm:text-[11px]"
          >
            <CheckCircle2 size={12} className="text-success" />
            {check === "Battery" && batteryCapacity ? `Battery: ${batteryCapacity}` : `${check}: OK`}
          </span>
        ))}
      </div>
    </div>
  );
}
