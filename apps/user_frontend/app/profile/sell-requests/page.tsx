import type { Metadata } from "next";
import { MySellRequestsPage } from "../../../components/profile/sell-requests/pages/MySellRequestsPage";

export const metadata: Metadata = { title: "My Sell Requests | HelloFi" };

export default function Page() {
  return <MySellRequestsPage />;
}
