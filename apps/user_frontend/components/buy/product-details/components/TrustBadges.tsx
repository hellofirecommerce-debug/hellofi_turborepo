import { CreditCard, FileCheck2, RotateCcw, ShieldCheck } from "lucide-react";

interface Props {
  warrantyLabel: string;
}

export function TrustBadges({ warrantyLabel }: Props) {
  const items = [
    { icon: RotateCcw, label: "7-Day Easy Returns", tone: "bg-emerald-50 text-emerald-600" },
    { icon: ShieldCheck, label: warrantyLabel, tone: "bg-orange-50 text-orange-600" },
    { icon: FileCheck2, label: "No Repair History", tone: "bg-slate-100 text-slate-700" },
    { icon: CreditCard, label: "Easy EMI Options", tone: "bg-blue-50 text-sell-blue" },
  ];

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
      {items.map(({ icon: Icon, label, tone }) => (
        <div
          key={label}
          className="flex flex-col items-center justify-center gap-2 rounded-xl border border-primary-light/40 bg-white px-2 py-3 text-center sm:py-4"
        >
          <span className={`flex h-9 w-9 items-center justify-center rounded-full ${tone}`}>
            <Icon size={18} />
          </span>
          <span className="text-[11px] font-medium leading-tight text-gray-700 sm:text-xs">
            {label}
          </span>
        </div>
      ))}
    </div>
  );
}
