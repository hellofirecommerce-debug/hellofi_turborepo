"use client";
// /profile/orders
import { useQuery } from "@apollo/client/react";
import { GET_MY_BUYING_ORDERS } from "../../../../lib/graphql/queries/profile.queries";
import type { MyBuyingOrder, Paged } from "../../../../lib/types/profile.types";
import { FilterTabs } from "../../shared/components/FilterTabs";
import { ListMessage } from "../../shared/components/ListMessage";
import { ListSkeleton } from "../../shared/components/ListSkeleton";
import { Pager } from "../../shared/components/Pager";
import { SearchBox } from "../../shared/components/SearchBox";
import { useOrderFilters } from "../../shared/hooks/useOrderFilters";
import { OrderCard } from "../components/OrderCard";
import { PromoCards } from "../components/PromoCards";
import { RecentActivity } from "../components/RecentActivity";

export function MyOrdersPage() {
  const f = useOrderFilters();
  const { data, previousData, error } = useQuery<{
    getMyBuyingOrders: Paged<MyBuyingOrder>;
  }>(GET_MY_BUYING_ORDERS, {
    variables: f.variables,
    fetchPolicy: "cache-and-network",
  });
  // keep showing the old list while the next one loads
  const list = (data ?? previousData)?.getMyBuyingOrders;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold text-hf-title lg:text-3xl">
          My Orders
        </h1>
        <SearchBox
          value={f.searchText}
          onChange={f.setSearchText}
          placeholder="Search orders…"
        />
      </div>
      <FilterTabs value={f.filter} onChange={f.changeFilter} />

      {error && !data ? (
        <ListMessage
          title="We couldn't load your orders"
          text="Please refresh the page and try again."
        />
      ) : !list ? (
        <ListSkeleton />
      ) : list.orders.length === 0 ? (
        f.isFiltered ? (
          <ListMessage title="No orders found" text="Try another tab or search." />
        ) : (
          <ListMessage
            title="You haven't ordered anything yet"
            text="Your orders and their delivery status will show up here."
            action={{ label: "Start Shopping", href: "/buy-used-gadgets" }}
          />
        )
      ) : (
        <div className="flex flex-col gap-4">
          {list.orders.map((o) => (
            <OrderCard key={o.id} order={o} />
          ))}
          <Pager
            page={list.page}
            totalPages={list.totalPages}
            onChange={f.setPage}
          />
        </div>
      )}

      <PromoCards />
      <RecentActivity />
    </div>
  );
}
