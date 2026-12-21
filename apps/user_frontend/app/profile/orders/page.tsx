import type { Metadata } from "next";
import { MyOrdersPage } from "../../../components/profile/orders/pages/MyOrdersPage";

export const metadata: Metadata = { title: "My Orders | HelloFi" };

export default function Page() {
  return <MyOrdersPage />;
}
