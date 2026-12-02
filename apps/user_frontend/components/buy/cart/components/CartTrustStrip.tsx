import { BadgePercent, PackageCheck, ShieldCheck } from "lucide-react";

const ITEMS = [
  { icon: PackageCheck, label: "Easy Return and Replacement Policy", tone: "bg-emerald-50 text-emerald-700" },
  { icon: BadgePercent, label: "Special Discounts on UPI and Cards", tone: "bg-amber-50 text-amber-700" },
  { icon: ShieldCheck, label: "Safe and Secure Payments", tone: "bg-blue-50 text-sell-blue" },
];

export function CartTrustStrip() {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {ITEMS.map(({ icon: Icon, label, tone }) => (
        <div
          key={label}
          className={`flex flex-col items-center justify-center gap-2 rounded-xl px-3 py-4 text-center ${tone}`}
        >
          <Icon size={20} />
          <span className="text-xs font-semibold">{label}</span>
        </div>
      ))}
    </div>
  );
}
