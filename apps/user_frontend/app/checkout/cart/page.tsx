import type { Metadata } from "next";
import { CartPage } from "../../../components/buy/cart/pages/CartPage";

export const metadata: Metadata = {
  title: "My Cart | HelloFi",
  robots: { index: false }, // personal page — keep out of search results
};

export default function Page() {
  return <CartPage />;
}
