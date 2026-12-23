import type { Metadata } from "next";
import { SavedAddressesPage } from "../../../components/profile/addresses/pages/SavedAddressesPage";

export const metadata: Metadata = { title: "Saved Addresses | HelloFi" };

export default function Page() {
  return <SavedAddressesPage />;
}
