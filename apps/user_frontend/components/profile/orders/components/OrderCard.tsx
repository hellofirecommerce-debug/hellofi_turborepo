import Image from "next/image";
import Link from "next/link";
import type { MyBuyingOrder } from "../../../../lib/types/profile.types";
import { formatDate } from "../../../../lib/utlils/date";
import { formatINR } from "../../../../lib/utlils/format";
import { toImageUrl } from "../../../../lib/utlils/image";
import { BuyingStatusBadge } from "../../shared/components/StatusBadge";

export function OrderCard({ order }: { order: MyBuyingOrder }) {
  const image = toImageUrl(order.image);
  const invoiceUrl = order.invoiceAvailable ? toImageUrl(order.invoice) : null;
  const inProgress = !["DELIVERED", "CANCELLED"].includes(order.status);
  const more = order.itemCount - 1;

  return (
    <article className="flex flex-col gap-4 rounded-xl border border-[#E4E9F4] bg-white p-4 shadow-[0_2px_10px_rgba(20,50,110,0.05)] sm:flex-row sm:items-center sm:p-5">
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-[#E9EDF7] bg-[#F9F9FF] sm:h-24 sm:w-24">
          {image && (
            <Image
              src={image}
              alt={order.productName}
              fill
              sizes="96px"
              className="object-contain p-2"
            />
          )}
        </div>
        <div className="min-w-0">
          <div className="flex flex-col-reverse items-start gap-x-3 gap-y-1.5 sm:flex-row sm:flex-wrap sm:items-center">
            <h2 className="text-sm font-semibold text-hf-title sm:text-base">
              {order.productName}
            </h2>
            <BuyingStatusBadge status={order.status} />
          </div>
          {(order.productDetails || more > 0) && (
            <p className="mt-0.5 text-xs text-gray-500">
              {order.productDetails}
              {more > 0 && (
                <span className="font-semibold text-gray-700">
                  {order.productDetails && " · "}+{more} more item
                  {more > 1 && "s"}
                </span>
              )}
            </p>
          )}
          <p className="mt-0.5 text-xs text-gray-500">
            Ordered {formatDate(order.createdAt)} · #{order.orderNo}
          </p>
          <p className="mt-1 text-base font-semibold text-sell-blue">
            {formatINR(order.totalAmount)}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 flex-col items-stretch gap-2.5 text-center sm:w-40">
        <Link
          href={`/profile/orders/${order.id}`}
          className={`rounded-md px-5 py-2.5 text-sm font-semibold transition sm:rounded-full ${
            inProgress
              ? "bg-sell-blue text-white hover:bg-[#0057D9]"
              : "border border-sell-blue text-sell-blue hover:bg-blue-50"
          }`}
        >
          {inProgress ? "Track Order" : "View Details"}
        </Link>
        {invoiceUrl && (
          <a
            href={invoiceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="py-1 text-xs font-semibold text-sell-blue hover:underline"
          >
            Download Invoice
          </a>
        )}
      </div>
    </article>
  );
}
