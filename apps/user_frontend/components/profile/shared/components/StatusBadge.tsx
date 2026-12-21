type Tone = "blue" | "green" | "amber" | "red";

const TONES: Record<Tone, string> = {
  blue: "bg-[#D8E2FF] text-[#0050CB]",
  green: "bg-[#6FFBBE] text-[#005236]",
  amber: "bg-[#FFE9CC] text-[#A15100]",
  red: "bg-red-100 text-red-700",
};

export function StatusBadge({ label, tone }: { label: string; tone: Tone }) {
  return (
    <span
      className={`inline-block shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-semibold ${TONES[tone]}`}
    >
      {label}
    </span>
  );
}

const BUYING: Record<string, { label: string; tone: Tone }> = {
  PAYMENT_PENDING: { label: "Payment pending", tone: "amber" },
  PAYMENT_FAILED: { label: "Payment failed", tone: "red" },
  PROCESSING: { label: "Processing", tone: "blue" },
  SHIPPED: { label: "Shipped", tone: "blue" },
  DOORSTEP: { label: "Out for Delivery", tone: "green" },
  OUT_FOR_DELIVERY: { label: "Out for Delivery", tone: "green" },
  DELIVERED: { label: "Delivered", tone: "green" },
  CANCELLED: { label: "Cancelled", tone: "red" },
  FAILED: { label: "Not placed", tone: "red" },
};

/** badge of a buying order or one of its items (earlier statuses = Processing) */
export function BuyingStatusBadge({ status }: { status: string }) {
  const { label, tone } = BUYING[status] ?? BUYING.PROCESSING!;
  return <StatusBadge label={label} tone={tone} />;
}
