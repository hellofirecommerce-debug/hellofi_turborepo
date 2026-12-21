"use client";
// /profile/orders/:orderId
import Link from "next/link";
import { useQuery } from "@apollo/client/react";
import { CalendarDays, Download, Headset, Wallet } from "lucide-react";
import { GET_MY_ORDER_DETAILS } from "../../../../lib/graphql/queries/profile.queries";
import { whatsappHref } from "../../../../lib/constants/contact";
import { formatDate } from "../../../../lib/utlils/date";
import { formatINR } from "../../../../lib/utlils/format";
import { toImageUrl } from "../../../../lib/utlils/image";
import { ListMessage } from "../../shared/components/ListMessage";
import { ListSkeleton } from "../../shared/components/ListSkeleton";
import { ProgressTracker } from "../../shared/components/ProgressTracker";
import { DeliveryInfoCard } from "../components/DeliveryInfoCard";
import { HelpBanner } from "../components/HelpBanner";
import { OrderItemCard } from "../components/OrderItemCard";
import { PaymentDetailsCard } from "../components/PaymentDetailsCard";
import type { MyOrderDetails } from "../types";

/** shown in place of the tracker when there is nothing to track */
const NO_TRACKING: Record<string, string> = {
  CANCELLED: "This order was cancelled.",
  PAYMENT_PENDING: "We are waiting for your payment to be confirmed.",
  PAYMENT_FAILED:
    "The payment was not completed, so this order was not placed.",
};

export function OrderDetailsPage({ orderId }: { orderId: string }) {
  const { data, loading } = useQuery<{ getBuyingOrderSummary: MyOrderDetails }>(
    GET_MY_ORDER_DETAILS,
    { variables: { orderId }, fetchPolicy: "cache-and-network" },
  );
  const order = data?.getBuyingOrderSummary;

  if (!order) {
    return loading ? (
      <ListSkeleton />
    ) : (
      <ListMessage
        title="We couldn't find this order on your account"
        action={{ label: "Back to My Orders", href: "/profile/orders" }}
      />
    );
  }

  const support = whatsappHref(
    `Hi HelloFi, I need help with my order #${order.orderNo}`,
  );
  const invoiceUrl = order.invoiceAvailable ? toImageUrl(order.invoice) : null;

  return (
    <div>
      <nav aria-label="Breadcrumb" className="text-xs text-gray-500">
        <Link href="/" className="hover:underline">
          Home
        </Link>{" "}
        /{" "}
        <Link href="/profile/orders" className="hover:underline">
          My Orders
        </Link>{" "}
        / <span className="font-semibold text-gray-800">#{order.orderNo}</span>
      </nav>

      <div className="mt-3 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="min-w-0">
          <h1 className="break-words text-xl font-bold text-hf-title sm:text-2xl">
            Order #{order.orderNo}
          </h1>
          <p className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1 text-sm text-gray-600">
            <span className="flex items-center gap-1.5">
              <CalendarDays size={15} /> {formatDate(order.createdAt)}
            </span>
            <span className="flex items-center gap-1.5">
              <Wallet size={15} /> {formatINR(order.pricing.totalAmount)}
            </span>
          </p>
        </div>
        <div className="flex shrink-0 gap-3">
          {invoiceUrl && (
            <a
              href={invoiceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-sell-blue bg-white px-3 py-2.5 text-xs font-semibold text-sell-blue sm:px-4 sm:text-sm"
            >
              <Download size={16} /> Download Invoice
            </a>
          )}
          <a
            href={support}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-sell-blue px-3 py-2.5 text-xs font-semibold text-white sm:px-4 sm:text-sm"
          >
            <Headset size={16} /> Contact Support
          </a>
        </div>
      </div>

      <div className="mt-6 grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex min-w-0 flex-col gap-6">
          <section className="rounded-xl border border-[#E4E9F4] bg-white p-5 shadow-[0_2px_10px_rgba(20,50,110,0.05)]">
            <h2 className="text-base font-semibold text-hf-title">
              Tracking Status
            </h2>
            <div className="mt-6 pb-2">
              {order.tracking.length > 0 ? (
                <ProgressTracker steps={order.tracking} showDates />
              ) : (
                <p className="text-sm text-gray-600">
                  {NO_TRACKING[order.status]}
                </p>
              )}
            </div>
          </section>

          {order.items.map((i) => (
            <OrderItemCard
              key={i.id}
              item={i}
              status={order.tracking.length > 0 ? i.status : order.status}
            />
          ))}

          {/* on smaller screens the banner comes last, after the payment card */}
          <HelpBanner href={support} className="hidden xl:block" />
        </div>

        <div className="grid min-w-0 gap-6 md:grid-cols-2 xl:grid-cols-1">
          <DeliveryInfoCard order={order} />
          <PaymentDetailsCard order={order} />
        </div>
        <HelpBanner href={support} className="xl:hidden" />
      </div>
    </div>
  );
}
