"use client";
import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { Briefcase, Home, MapPin } from "lucide-react";
import { toast } from "sonner";
import { DELETE_ADDRESS } from "../../../../lib/graphql/mutations/checkout.mutations";
import type { Address } from "../../../../lib/types/address.types";

const TYPES = {
  HOME: { label: "Home Address", icon: Home },
  WORK: { label: "Work Address", icon: Briefcase },
  OTHER: { label: "Other Address", icon: MapPin },
};

interface Props {
  address: Address;
  onEdit: () => void;
  onRemoved: () => void;
}

export function AddressBookCard({ address: a, onEdit, onRemoved }: Props) {
  const [confirming, setConfirming] = useState(false);
  const [deleteAddress, { loading }] = useMutation<{
    deleteAddress: boolean | null;
  }>(DELETE_ADDRESS);
  const { label, icon: Icon } = TYPES[a.addressType];

  const remove = async () => {
    const { data } = await deleteAddress({ variables: { id: a.id } });
    if (!data?.deleteAddress) {
      toast.error("We couldn't remove this address. Please try again.");
      return;
    }
    toast.success("Address removed");
    onRemoved();
  };

  return (
    <article
      className={`flex flex-col rounded-xl border bg-white p-5 ${
        a.isDefault ? "border-sell-blue/50" : "border-[#E4E9F4]"
      }`}
    >
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#DAE5FF] text-sell-blue">
          <Icon size={17} />
        </span>
        <h3 className="text-base font-semibold text-hf-title">{label}</h3>
        {a.isDefault && (
          <span className="ml-auto rounded-full bg-[#DAE5FF] px-2.5 py-0.5 text-[11px] font-semibold text-sell-blue">
            Default
          </span>
        )}
      </div>
      <p className="mt-4 text-sm font-medium text-hf-title">{a.name}</p>
      <p className="mt-1 break-words text-sm leading-relaxed text-gray-600">
        {a.address}
        {a.landMark && `, ${a.landMark}`}
        <br />
        {a.cityDistrict}, {a.state} {a.pinCode}
        <br />
        +91 {a.contact}
      </p>
      <div className="mt-auto pt-4">
        <div className="flex gap-5 border-t border-[#E9EDF7] pt-3 text-sm font-semibold">
          {confirming ? (
            <>
              <span className="font-normal text-gray-600">Remove?</span>
              <button
                type="button"
                disabled={loading}
                onClick={remove}
                className="cursor-pointer text-red-600 disabled:opacity-50"
              >
                {loading ? "Removing…" : "Yes, remove"}
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => setConfirming(false)}
                className="cursor-pointer text-gray-600"
              >
                No
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={onEdit}
                className="cursor-pointer text-sell-blue"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => setConfirming(true)}
                className="cursor-pointer text-gray-600 hover:text-red-600"
              >
                Remove
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
