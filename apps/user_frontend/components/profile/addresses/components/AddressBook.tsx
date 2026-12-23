"use client";
import { useState, type ReactNode } from "react";
import { useQuery } from "@apollo/client/react";
import { MapPinPlus, Plus } from "lucide-react";
import { GET_MY_ADDRESSES } from "../../../../lib/graphql/queries/checkout.queries";
import type { Address } from "../../../../lib/types/address.types";
import { AddressModal } from "../../../address/AddressModal";
import { ListMessage } from "../../shared/components/ListMessage";
import { AddressBookCard } from "./AddressBookCard";

export function AddressBook({ heading }: { heading: ReactNode }) {
  // null = closed, "new" = add, an address = edit
  const [editing, setEditing] = useState<Address | "new" | null>(null);
  const { data, error, refetch } = useQuery<{ getMyAddresses: Address[] }>(
    GET_MY_ADDRESSES,
    { fetchPolicy: "cache-and-network" },
  );
  const addresses = data?.getMyAddresses ?? [];

  return (
    <section>
      <div className="flex items-center justify-between gap-3">
        {heading}
        <button
          type="button"
          onClick={() => setEditing("new")}
          className="flex shrink-0 cursor-pointer items-center gap-1.5 text-sm font-semibold text-sell-blue hover:underline"
        >
          <Plus size={15} /> Add New Address
        </button>
      </div>

      <div className="mt-4">
        {error && !data ? (
          <ListMessage
            title="We couldn't load your addresses"
            text="Please refresh the page and try again."
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {addresses.map((a) => (
              <AddressBookCard
                key={a.id}
                address={a}
                onEdit={() => setEditing(a)}
                onRemoved={() => refetch()}
              />
            ))}
            <button
              type="button"
              onClick={() => setEditing("new")}
              className="flex min-h-44 cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-[#C9D5EC] text-sm text-gray-600 transition hover:border-sell-blue hover:text-sell-blue"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#E5EEFF]">
                <MapPinPlus size={20} />
              </span>
              Add New Delivery Address
            </button>
          </div>
        )}
      </div>

      {editing && (
        <AddressModal
          isOpen
          address={editing === "new" ? null : editing}
          purpose="delivery"
          fullScreenOnMobile
          onClose={() => setEditing(null)}
          onSaved={(saved) => {
            if (!saved) return; // not saved; the error toast is already shown
            setEditing(null);
            void refetch();
          }}
        />
      )}
    </section>
  );
}
