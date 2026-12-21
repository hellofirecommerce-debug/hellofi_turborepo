import { CheckCircle2, CreditCard } from "lucide-react";
import { formatINR } from "../../../../lib/utlils/format";
import type { MyOrderDetails } from "../types";

const CHANNELS: Record<string, string> = {
  card: "card",
  upi: "UPI",
  netbanking: "net banking",
  emi: "EMI",
  wallet: "wallet",
};

interface RowProps {
  label: string;
  value: string;
  green?: boolean;
}

const Row = ({ label, value, green }: RowProps) => (
  <div className="flex justify-between gap-3 text-sm">
    <dt className="text-gray-600">{label}</dt>
    <dd className={`font-medium ${green ? "text-[#006C49]" : "text-hf-title"}`}>
      {value}
    </dd>
  </div>
);

export function PaymentDetailsCard({ order }: { order: MyOrderDetails }) {
  const p = order.pricing;
  const settled = ["FULLY_PAID", "COD_COLLECTED"].includes(order.paymentStatus);
  // money still to be collected at the door (cash on delivery orders)
  const due =
    settled || order.tracking.length === 0 ? 0 : order.remainingAmount;
  const payment = order.payments.find((x) => x.paymentStatus === "SUCCESS");
  const channel = payment?.paymentChannel;

  return (
    <section className="rounded-xl border border-[#E4E9F4] bg-white p-5 shadow-[0_2px_10px_rgba(20,50,110,0.05)]">
      <h2 className="border-b border-[#E9EDF7] pb-3 text-base font-semibold text-hf-title">
        Payment Details
      </h2>
      <dl className="mt-4 flex flex-col gap-3">
        <Row label="Item total (MRP)" value={formatINR(p.totalMrp)} />
        {p.discountOnMrp > 0 && (
          <Row label="Discount" value={`−${formatINR(p.discountOnMrp)}`} green />
        )}
        {p.couponDiscount > 0 && (
          <Row label="Coupon" value={`−${formatINR(p.couponDiscount)}`} green />
        )}
        {p.platformFee > 0 && (
          <Row label="Platform fee" value={formatINR(p.platformFee)} />
        )}
        {p.deliveryCharges > 0 ? (
          <Row label="Shipping fee" value={formatINR(p.deliveryCharges)} />
        ) : (
          <Row label="Shipping fee" value="FREE" green />
        )}
      </dl>

      <div className="mt-4 flex items-center justify-between border-t border-[#E9EDF7] pt-4">
        <span className="text-sm font-medium text-hf-title">
          {settled ? "Total paid" : "Order total"}
        </span>
        <span className="text-xl font-bold text-sell-blue">
          {formatINR(p.totalAmount)}
        </span>
      </div>
      <p className="mt-1 text-right text-[11px] text-gray-500">
        Inclusive of all taxes
      </p>

      {due > 0 && (
        <p className="mt-3 rounded-lg bg-[#FFF4E3] px-3.5 py-2.5 text-sm text-[#A15100]">
          Paid {formatINR(p.totalAmount - due)} ·{" "}
          <strong>{formatINR(due)} to pay on delivery</strong>
        </p>
      )}

      {payment && (
        <div className="mt-4 flex items-center gap-3 rounded-lg bg-[#F0F4FF] p-3.5">
          <CreditCard size={20} className="shrink-0 text-gray-600" />
          <p className="flex-1 text-sm text-gray-700">
            {channel ? `Paid by ${CHANNELS[channel] ?? channel}` : "Paid online"}
          </p>
          <CheckCircle2 size={18} className="shrink-0 text-[#006C49]" />
        </div>
      )}
    </section>
  );
}
