import type { Metadata } from "next";
import { OrderDetailsPage } from "../../../../components/profile/orders/pages/OrderDetailsPage";

export const metadata: Metadata = { title: "Order Details | HelloFi" };

export default async function Page({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  return <OrderDetailsPage orderId={orderId} />;
}
