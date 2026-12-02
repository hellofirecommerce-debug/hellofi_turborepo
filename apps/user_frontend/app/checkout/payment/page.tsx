import type { Metadata } from "next";
import { PaymentPage } from "../../../components/buy/payment/pages/PaymentPage";

export const metadata: Metadata = {
  title: "Payment | HelloFi",
  robots: { index: false }, // personal page — keep out of search results
};

export default function Page() {
  return <PaymentPage />;
}
