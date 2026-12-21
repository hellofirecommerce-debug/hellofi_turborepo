"use client";
import Link from "next/link";
import { useQuery } from "@apollo/client/react";
import { CreditCard, Tag, Truck } from "lucide-react";
import { GET_MY_RECENT_ACTIVITY } from "../../../../lib/graphql/queries/profile.queries";
import type { ProfileActivity } from "../../../../lib/types/profile.types";
import { formatINR } from "../../../../lib/utlils/format";
import { createdAtLabel } from "../../../sell/sell-order-details/format";

const ICONS = { PAYMENT: CreditCard, ORDER: Truck, SELL: Tag };

export function RecentActivity() {
  const { data } = useQuery<{ getMyRecentActivity: ProfileActivity[] }>(
    GET_MY_RECENT_ACTIVITY,
    { fetchPolicy: "cache-and-network" },
  );
  const items = data?.getMyRecentActivity ?? [];
  if (items.length === 0) return null;

  return (
    <section>
      <h2 className="text-lg font-semibold text-hf-title">Recent Activity</h2>
      <ul className="mt-3 divide-y divide-[#E1E6F2]">
        {items.map((a) => {
          const Icon = ICONS[a.type];
          return (
            <li key={a.id}>
              <Link
                href={
                  a.orderId
                    ? `/profile/orders/${a.orderId}`
                    : `/sell/orderDetails/${a.sellOrderNo}`
                }
                className="flex items-center gap-4 py-4 hover:bg-white/70"
              >
                <Icon size={18} className="shrink-0 text-gray-500" />
                <span className="min-w-0 flex-1">
                  <span className="block break-words text-sm text-hf-title">
                    {a.title}
                  </span>
                  <span className="block text-xs text-gray-500">
                    {createdAtLabel(a.createdAt)}
                    {a.trackingId && ` · Tracking: ${a.trackingId}`}
                  </span>
                </span>
                {a.amount != null && (
                  <span className="shrink-0 text-sm font-semibold text-[#006C49]">
                    {formatINR(a.amount)}
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
