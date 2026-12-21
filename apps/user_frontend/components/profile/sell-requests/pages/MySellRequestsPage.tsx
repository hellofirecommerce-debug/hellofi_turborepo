"use client";
// /profile/sell-requests
import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@apollo/client/react";
import { Plus } from "lucide-react";
import { GET_MY_SELLING_ORDERS } from "../../../../lib/graphql/queries/profile.queries";
import type {
  MySellingOrder,
  Paged,
} from "../../../../lib/types/profile.types";
import { FilterTabs } from "../../shared/components/FilterTabs";
import { ListMessage } from "../../shared/components/ListMessage";
import { ListSkeleton } from "../../shared/components/ListSkeleton";
import { Pager } from "../../shared/components/Pager";
import { SearchBox } from "../../shared/components/SearchBox";
import { useOrderFilters } from "../../shared/hooks/useOrderFilters";
import { RescheduleModal } from "../components/RescheduleModal";
import { SellRequestCard } from "../components/SellRequestCard";
import { SELL_DEVICE_PATH } from "../constants";

export function MySellRequestsPage() {
  const f = useOrderFilters();
  const [rescheduling, setRescheduling] = useState<MySellingOrder | null>(null);
  const { data, previousData, error, refetch } = useQuery<{
    getMySellingOrders: Paged<MySellingOrder>;
  }>(GET_MY_SELLING_ORDERS, {
    variables: f.variables,
    fetchPolicy: "cache-and-network",
  });
  // keep showing the old list while the next one loads
  const list = (data ?? previousData)?.getMySellingOrders;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-hf-title">
            My Sell Requests
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Track and manage your electronics trade-ins.
          </p>
        </div>
        <Link
          href={SELL_DEVICE_PATH}
          className="flex shrink-0 items-center justify-center gap-2 rounded-lg bg-success px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-600"
        >
          <Plus size={16} /> Sell New Device
        </Link>
      </div>
      <div className="flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
        <FilterTabs value={f.filter} onChange={f.changeFilter} />
        <SearchBox
          value={f.searchText}
          onChange={f.setSearchText}
          placeholder="Search my requests…"
        />
      </div>

      {error && !data ? (
        <ListMessage
          title="We couldn't load your sell requests"
          text="Please refresh the page and try again."
        />
      ) : !list ? (
        <ListSkeleton />
      ) : list.orders.length === 0 ? (
        f.isFiltered ? (
          <ListMessage
            title="No sell requests found"
            text="Try another tab or search."
          />
        ) : (
          <ListMessage
            title="You haven't sold anything yet"
            text="Get a price for your old device in a few minutes."
            action={{ label: "Sell a Device", href: SELL_DEVICE_PATH }}
          />
        )
      ) : (
        <>
          {list.orders.map((o) => (
            <SellRequestCard
              key={o.id}
              order={o}
              onReschedule={() => setRescheduling(o)}
            />
          ))}
          <Pager
            page={list.page}
            totalPages={list.totalPages}
            onChange={f.setPage}
          />
        </>
      )}

      {rescheduling && (
        <RescheduleModal
          order={rescheduling}
          onClose={() => setRescheduling(null)}
          onSaved={() => refetch()}
        />
      )}
    </div>
  );
}
