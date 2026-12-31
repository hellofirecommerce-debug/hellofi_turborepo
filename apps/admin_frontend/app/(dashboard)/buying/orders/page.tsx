"use client";
import React, { useState } from "react";
import { useQuery } from "@apollo/client/react";
import { PageHeader } from "../../../../components/ui/PageHeader";
import { canManage } from "../../../../lib/access";
import { useCurrentAdmin } from "../../../../lib/hooks/useAdminAuth";
import {
  GET_ADMIN_BUYING_ORDERS,
  GET_ADMIN_BUYING_ORDER_CITIES,
} from "../../../../lib/graphql/queries/buyingOrder.queries";
import { BuyingOrderFilterBar } from "./components/BuyingOrderFilterBar";
import {
  BuyingOrderTable,
  type OrderPopup,
} from "./components/BuyingOrderTable";
import { CustomerInfoModal } from "./components/CustomerInfoModal";
import { InvoiceModal } from "./components/InvoiceModal";
import { OrderItemsModal } from "./components/OrderItemsModal";
import { PaymentInfoModal } from "./components/PaymentInfoModal";
import { PaymentSummaryCards } from "./components/PaymentSummaryCards";
import {
  DEFAULT_BUYING_ORDER_FILTER,
  type BuyingOrder,
  type BuyingOrderFilterState,
  type BuyingOrdersPage as OrdersPage,
} from "./types";
import { buildFilter } from "./helpers";

export default function BuyingOrdersPage() {
  const admin = useCurrentAdmin();
  const canEdit = canManage(admin, "BUYING_ORDERS");
  const [filter, setFilter] = useState(DEFAULT_BUYING_ORDER_FILTER);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [popup, setPopup] = useState<{
    name: OrderPopup;
    order: BuyingOrder;
  } | null>(null);

  const { data, previousData, error, refetch } = useQuery<{
    adminBuyingOrders: OrdersPage;
  }>(GET_ADMIN_BUYING_ORDERS, {
    variables: { filter: buildFilter(filter, page, pageSize) },
    fetchPolicy: "cache-and-network",
  });
  const { data: cityData } = useQuery<{ adminBuyingOrderCities: string[] }>(
    GET_ADMIN_BUYING_ORDER_CITIES,
  );

  // the old rows stay while the next page loads
  const result = (data ?? previousData)?.adminBuyingOrders;

  const changeFilter = (patch: Partial<BuyingOrderFilterState>) => {
    setFilter((prev) => ({ ...prev, ...patch }));
    setPage(1);
  };

  // always the newest version of the opened order
  const orderFor = (name: OrderPopup) =>
    popup?.name === name
      ? (result?.orders.find((o) => o.id === popup.order.id) ?? popup.order)
      : null;
  const popupProps = { onClose: () => setPopup(null) };
  const onUpdated = () => {
    refetch();
  };

  return (
    <div>
      <PageHeader
        title="Buying Orders"
        breadcrumbs={[{ label: "Buying" }, { label: "Orders" }]}
      />

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-gray-100 p-4">
          <PaymentSummaryCards
            summary={result?.summary}
            active={filter.payment}
            onSelect={(payment) => changeFilter({ payment })}
          />
          <BuyingOrderFilterBar
            value={filter}
            cities={cityData?.adminBuyingOrderCities ?? []}
            onChange={changeFilter}
            onClear={() => {
              setFilter(DEFAULT_BUYING_ORDER_FILTER);
              setPage(1);
            }}
          />
          {error && <p className="text-sm text-red-600">{error.message}</p>}
        </div>

        <BuyingOrderTable
          data={result?.orders ?? []}
          total={result?.total ?? 0}
          currentPage={page}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setPage(1);
          }}
          onOpen={(name, order) => setPopup({ name, order })}
          canEdit={canEdit}
          canCreateInvoice={canEdit && canManage(admin, "INVENTORY")}
          loading={!result && !error}
        />
      </div>

      <PaymentInfoModal order={orderFor("payment")} {...popupProps} />
      <CustomerInfoModal order={orderFor("customer")} {...popupProps} />
      <OrderItemsModal
        order={orderFor("items")}
        onUpdated={onUpdated}
        canEdit={canEdit}
        {...popupProps}
      />
      <InvoiceModal
        order={orderFor("invoice")}
        onUpdated={onUpdated}
        {...popupProps}
      />
    </div>
  );
}
