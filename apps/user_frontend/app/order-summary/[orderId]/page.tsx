import type { Metadata } from "next";
import { OrderSummaryPage } from "../../../components/buy/order-summary/pages/OrderSummaryPage";

export const metadata: Metadata = {
  title: "Order Summary | HelloFi",
  robots: { index: false }, // personal page — keep out of search results
};

export default async function Page({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  return <OrderSummaryPage orderId={orderId} />;
}
