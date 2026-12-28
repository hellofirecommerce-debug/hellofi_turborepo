import { OrderFilterState } from "./types";
import { dateVariables } from "../../../../lib/orders/dateFilter";
import { formatINR } from "../../../../lib/orders/format";

export { formatCreatedAt, formatINR } from "../../../../lib/orders/format";

const trim = (v: string) => v.trim() || undefined;

// UI filter state -> GraphQL variables
export function buildFilterVariables(
  f: OrderFilterState,
  page: number,
  limit: number,
) {
  const filter: Record<string, unknown> = {
    page,
    limit,
    ...dateVariables(f),
    orderNo: trim(f.orderNo),
    productName: trim(f.productName),
    timelineStatus: f.timelineStatus || undefined,
    city: f.city || undefined,
    fulfilment: f.fulfilment !== "ALL" ? f.fulfilment : undefined,
  };

  // one box for name or number
  const customer = f.customer.trim();
  if (customer) {
    if (/^[\d+\s-]+$/.test(customer)) {
      filter.customerNumber = customer.replace(/[\s+-]/g, "");
    } else {
      filter.customerName = customer;
    }
  }

  return { filter };
}

export const formatCharge = (n: number) => (n > 0 ? formatINR(n) : "Free");

export function orderTypeLabel(order: {
  pickupMethod?: string | null;
  isDropToOffice: boolean;
}) {
  if (order.isDropToOffice) return "Drop to office";
  if (order.pickupMethod === "pickup-via-us") return "Pickup via us";
  if (order.pickupMethod === "pickup-via-staff") return "Pickup via staff";
  if (order.pickupMethod === "self") return "Self ship";
  return "N/A";
}

export const ORDER_STATUS_OPTIONS = [
  { status: "created", label: "Created" },
  { status: "paymentcompleted", label: "Payment Completed" },
  { status: "pickuprequested", label: "Pickup Requested" },
  { status: "outforpickup", label: "Out For Pickup" },
  { status: "pickupsuccessful", label: "Pickup Successful" },
  { status: "cancelled", label: "Cancelled" },
  {
    status: "productreturnedtocustomer",
    label: "Product Returned to Customer",
  },
];
