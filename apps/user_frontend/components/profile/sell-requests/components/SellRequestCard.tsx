import Image from "next/image";
import Link from "next/link";
import { CalendarDays, Clock, Download, Hash } from "lucide-react";
import type { MySellingOrder } from "../../../../lib/types/profile.types";
import { formatDate } from "../../../../lib/utlils/date";
import { formatINR } from "../../../../lib/utlils/format";
import { toImageUrl } from "../../../../lib/utlils/image";
import { shortDate } from "../../../sell/sell-order-details/format";
import { ProgressTracker } from "../../shared/components/ProgressTracker";
import { StatusBadge } from "../../shared/components/StatusBadge";
import { SELL_DEVICE_PATH } from "../constants";

const TONE = {
  NOT_CONFIRMED: "amber",
  ACTIVE: "amber",
  COMPLETED: "green",
  CANCELLED: "red",
} as const;

const PRIMARY =
  "rounded-md bg-sell-blue px-5 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-[#0057D9]";
const OUTLINE =
  "flex cursor-pointer items-center justify-center gap-2 rounded-md border border-sell-blue px-5 py-2.5 text-sm font-semibold text-sell-blue transition hover:bg-blue-50";

interface Props {
  order: MySellingOrder;
  onReschedule: () => void;
}

export function SellRequestCard({ order, onReschedule }: Props) {
  const image = toImageUrl(order.productImage);
  const completed = order.status === "COMPLETED";

  return (
    <article className="rounded-xl border border-[#E4E9F4] bg-white p-4 shadow-[0_2px_10px_rgba(20,50,110,0.05)] sm:p-6">
      <div className="flex flex-col gap-5 md:flex-row">
        <div className="relative h-44 w-full shrink-0 overflow-hidden rounded-lg bg-[#E5EEFF] md:h-40 md:w-40">
          {image && (
            <Image
              src={image}
              alt={order.productName}
              fill
              sizes="(max-width: 768px) 100vw, 160px"
              className="object-contain p-4"
            />
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col justify-between gap-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-between">
            <div className="min-w-0">
              <h2 className="text-base font-semibold text-hf-title sm:text-lg">
                {order.productName}
              </h2>
              {order.variantName && (
                <p className="text-sm text-gray-500">{order.variantName}</p>
              )}
              <p className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
                <span className="flex items-center gap-1.5">
                  <CalendarDays size={14} /> {formatDate(order.createdAt)}
                </span>
                <span className="flex items-center gap-1">
                  <Hash size={13} /> {order.orderNo}
                </span>
              </p>
              {order.status === "ACTIVE" && order.scheduleDate && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-gray-700">
                  <Clock size={14} className="shrink-0" />
                  {order.isDropToOffice ? "Store visit" : "Pickup"}:{" "}
                  {shortDate(order.scheduleDate)}
                  {order.scheduleSlot && `, ${order.scheduleSlot}`}
                </p>
              )}
            </div>
            <div className="flex shrink-0 items-center justify-between gap-1.5 sm:flex-col sm:items-end sm:justify-start">
              <StatusBadge label={order.statusLabel} tone={TONE[order.status]} />
              <div className="text-right">
                <p
                  className={`text-xl font-bold ${
                    completed ? "text-[#006C49]" : "text-sell-blue"
                  }`}
                >
                  {formatINR(order.totalAmount)}
                </p>
                <p className="text-xs text-gray-500">
                  {completed ? "Sold for" : "Quoted price"}
                </p>
              </div>
            </div>
          </div>
          {order.status !== "CANCELLED" && (
            <ProgressTracker steps={order.steps} />
          )}
        </div>
      </div>

      {/* the details page says "confirmed", so not for cancelled orders */}
      {order.status !== "CANCELLED" && (
        <div className="mt-5 flex flex-col gap-3 border-t border-[#E9EDF7] pt-5 sm:flex-row sm:justify-end">
          <Actions order={order} onReschedule={onReschedule} />
        </div>
      )}
    </article>
  );
}

function Actions({ order, onReschedule }: Props) {
  const invoiceUrl = toImageUrl(order.invoiceLink);
  const details = `/sell/orderDetails/${order.orderNo}`;

  if (order.status === "NOT_CONFIRMED") {
    return (
      <Link href={`/sell/checkout/${order.orderNo}`} className={PRIMARY}>
        Book Pickup
      </Link>
    );
  }
  return (
    <>
      {order.canReschedule && (
        <button type="button" onClick={onReschedule} className={OUTLINE}>
          {order.isDropToOffice ? "Reschedule Visit" : "Reschedule Pickup"}
        </button>
      )}
      {invoiceUrl && (
        <a
          href={invoiceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={OUTLINE}
        >
          <Download size={15} /> Download Invoice
        </a>
      )}
      {order.status === "COMPLETED" ? (
        <>
          <Link href={details} className={OUTLINE}>
            View Details
          </Link>
          <Link href={SELL_DEVICE_PATH} className={PRIMARY}>
            Sell Another
          </Link>
        </>
      ) : (
        <Link href={details} className={PRIMARY}>
          View Details
        </Link>
      )}
    </>
  );
}
