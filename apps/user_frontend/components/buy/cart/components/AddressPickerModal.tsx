"use client";
// "Select Delivery Address" — pick, add, edit or delete an address.
// Full screen on phones with the confirm button fixed at the bottom.
import { useEffect, useState } from "react";
import { useMutation, useQuery } from "@apollo/client/react";
import { MapPin, Pencil, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { GET_MY_ADDRESSES } from "../../../../lib/graphql/queries/checkout.queries";
import { DELETE_ADDRESS } from "../../../../lib/graphql/mutations/checkout.mutations";
import type { Address } from "../../../../lib/types/address.types";
import { AddressModal } from "../../../address/AddressModal";

interface Props {
  open: boolean;
  selectedId?: string | null;
  onClose: () => void;
  onConfirm: (address: Address) => void;
}

const TYPE_LABEL: Record<Address["addressType"], string> = {
  HOME: "Home",
  WORK: "Office",
  OTHER: "Other",
};

export function AddressPickerModal({ open, selectedId, onClose, onConfirm }: Props) {
  const { data, loading, refetch } = useQuery<{ getMyAddresses: Address[] }>(GET_MY_ADDRESSES, {
    skip: !open,
    fetchPolicy: "cache-and-network",
  });
  const addresses = data?.getMyAddresses ?? [];

  const [chosen, setChosen] = useState<string | null>(null);
  const [form, setForm] = useState<{ open: boolean; address?: Address | null }>({ open: false });
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [deleteAddress, { loading: deleting }] = useMutation(DELETE_ADDRESS);

  // default choice: what was picked before → default address → first
  useEffect(() => {
    if (!open || addresses.length === 0) return;
    setChosen((prev) => {
      if (prev && addresses.some((a) => a.id === prev)) return prev;
      if (selectedId && addresses.some((a) => a.id === selectedId)) return selectedId;
      return (addresses.find((a) => a.isDefault) ?? addresses[0])!.id;
    });
  }, [open, addresses, selectedId]);

  // no saved address yet → go straight to the add form
  const noAddresses = open && !loading && data !== undefined && addresses.length === 0;
  useEffect(() => {
    if (noAddresses) setForm({ open: true, address: null });
  }, [noAddresses]);

  // lock page scroll + Escape to close
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !form.open && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, form.open, onClose]);

  if (!open) return null;

  const handleDelete = async (id: string) => {
    try {
      await deleteAddress({ variables: { id } });
      if (chosen === id) setChosen(null);
      setConfirmDelete(null);
      await refetch();
      toast.success("Address deleted");
    } catch (err: any) {
      toast.error(err?.message || "Could not delete the address");
    }
  };

  const selected = addresses.find((a) => a.id === chosen);

  return (
    <>
      <div
        className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 sm:p-4"
        onClick={onClose}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Select delivery address"
          onClick={(e) => e.stopPropagation()}
          className="flex h-[100dvh] w-full flex-col bg-white sm:h-auto sm:max-h-[85vh] sm:max-w-lg sm:rounded-2xl sm:shadow-2xl"
        >
          {/* header */}
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
            <h2 className="text-base font-bold text-sell-blue">Select Delivery Address</h2>
            <button
              type="button"
              aria-label="Close"
              onClick={onClose}
              className="cursor-pointer rounded-full p-1 text-gray-500 hover:bg-gray-100"
            >
              <X size={20} />
            </button>
          </div>

          {/* list */}
          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4 sm:px-5">
            {loading && addresses.length === 0 ? (
              <>
                <div className="h-24 animate-pulse rounded-xl bg-gray-100" />
                <div className="h-24 animate-pulse rounded-xl bg-gray-100" />
              </>
            ) : (
              addresses.map((a) => {
                const active = a.id === chosen;
                return (
                  <div
                    key={a.id}
                    role="radio"
                    aria-checked={active}
                    tabIndex={0}
                    onClick={() => setChosen(a.id)}
                    onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setChosen(a.id)}
                    className={`cursor-pointer rounded-xl border p-3.5 transition ${
                      active ? "border-sell-blue bg-blue-50/60 ring-1 ring-sell-blue" : "border-card-border hover:border-gray-300"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`flex h-4 w-4 items-center justify-center rounded-full border-2 ${
                            active ? "border-sell-blue" : "border-gray-300"
                          }`}
                        >
                          {active && <span className="h-2 w-2 rounded-full bg-sell-blue" />}
                        </span>
                        <span className="text-sm font-semibold text-gray-900">
                          {TYPE_LABEL[a.addressType]}
                          {a.isDefault && <span className="ml-1 font-normal text-gray-500">(Default)</span>}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setForm({ open: true, address: a });
                          }}
                          className="flex cursor-pointer items-center gap-1 text-xs font-semibold text-sell-blue"
                        >
                          <Pencil size={12} /> Edit
                        </button>
                        <button
                          type="button"
                          aria-label="Delete address"
                          onClick={(e) => {
                            e.stopPropagation();
                            setConfirmDelete(a.id);
                          }}
                          className="flex cursor-pointer items-center text-gray-400 hover:text-red-500"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                    <p className="mt-2 pl-6 text-sm font-medium text-gray-800">{a.name}</p>
                    <p className="pl-6 text-xs leading-relaxed text-gray-600">
                      {[a.address, a.landMark, a.cityDistrict, a.state].filter(Boolean).join(", ")} – {a.pinCode}
                    </p>
                    <p className="mt-1 pl-6 text-xs text-gray-600">+91 {a.contact}</p>

                    {confirmDelete === a.id && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="mt-3 flex items-center justify-between gap-2 rounded-lg bg-red-50 px-3 py-2"
                      >
                        <span className="text-xs font-medium text-red-700">Delete this address?</span>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setConfirmDelete(null)}
                            className="cursor-pointer rounded-md px-2.5 py-1 text-xs font-semibold text-gray-600 hover:bg-white"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            disabled={deleting}
                            onClick={() => handleDelete(a.id)}
                            className="cursor-pointer rounded-md bg-red-500 px-2.5 py-1 text-xs font-semibold text-white disabled:opacity-60"
                          >
                            {deleting ? "Deleting..." : "Delete"}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}

            <button
              type="button"
              onClick={() => setForm({ open: true, address: null })}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-300 py-3.5 text-sm font-semibold text-gray-600 transition hover:border-sell-blue hover:text-sell-blue"
            >
              <Plus size={16} /> Add New Address
            </button>
          </div>

          {/* footer — stays at the bottom on phones */}
          <div className="border-t border-gray-100 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-5 sm:pb-4">
            <button
              type="button"
              disabled={!selected}
              onClick={() => selected && onConfirm(selected)}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-sell-blue py-3 text-sm font-semibold text-white transition hover:bg-primary-light-hover disabled:cursor-not-allowed disabled:bg-gray-300"
            >
              <MapPin size={16} />
              Deliver to this address
            </button>
          </div>
        </div>
      </div>

      <AddressModal
        isOpen={form.open}
        address={form.address}
        purpose="delivery"
        fullScreenOnMobile
        onClose={() => {
          setForm({ open: false });
          // closed the first-address form without saving → nothing to pick from
          if (addresses.length === 0) onClose();
        }}
        onSaved={async (saved) => {
          setForm({ open: false });
          await refetch();
          setChosen(saved.id);
        }}
      />
    </>
  );
}
