import { Truck } from "lucide-react";
import type { MyOrderDetails } from "../types";

export function DeliveryInfoCard({ order }: { order: MyOrderDetails }) {
  const a = order.shippingAddress;
  const trackingIds = [
    ...new Set(order.items.map((i) => i.trackingId).filter(Boolean)),
  ];

  return (
    <section className="rounded-xl border border-[#E4E9F4] bg-white p-5 shadow-[0_2px_10px_rgba(20,50,110,0.05)]">
      <h2 className="border-b border-[#E9EDF7] pb-3 text-base font-semibold text-hf-title">
        Delivery Information
      </h2>
      <p className="mt-4 text-[11px] uppercase tracking-wide text-gray-500">
        Recipient
      </p>
      <p className="mt-0.5 text-sm font-medium text-hf-title">{a.name}</p>
      <p className="text-sm text-gray-600">+91 {a.contact}</p>
      <p className="mt-4 text-[11px] uppercase tracking-wide text-gray-500">
        Shipping address
      </p>
      <p className="mt-0.5 text-sm leading-relaxed text-gray-700">
        {a.address}
        {a.landMark && `, ${a.landMark}`}, {a.cityDistrict}, {a.state} -{" "}
        {a.pinCode}
      </p>
      {trackingIds.length > 0 && (
        <div className="mt-4 flex items-center gap-3 rounded-lg bg-[#E5EEFF] p-3.5">
          <Truck size={20} className="shrink-0 text-sell-blue" />
          <div className="min-w-0">
            <p className="text-xs text-gray-500">Tracking number</p>
            <p className="break-words text-sm font-semibold text-hf-title">
              {trackingIds.join(", ")}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
