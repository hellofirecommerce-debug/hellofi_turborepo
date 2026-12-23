// /profile/addresses
import { AddressBook } from "../components/AddressBook";

export function SavedAddressesPage() {
  return (
    <AddressBook
      heading={
        <div>
          <h1 className="text-2xl font-semibold text-hf-title">
            Saved Addresses
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Used for your deliveries and pickups.
          </p>
        </div>
      }
    />
  );
}
