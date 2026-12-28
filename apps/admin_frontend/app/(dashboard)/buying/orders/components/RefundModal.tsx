"use client";
import React, { useEffect, useState } from "react";
import { useMutation } from "@apollo/client/react";
import { Button, Input, Label, Modal } from "@repo/ui";
import { toast } from "sonner";
import { selectClass } from "../../../../../components/filters/OrderDateFilter";
import { ADMIN_UPDATE_BUYING_ITEM_REFUND } from "../../../../../lib/graphql/mutations/buyingOrder.mutations";
import type { BuyingOrderItem } from "../types";
import { REFUND_NEXT, labelOf } from "../helpers";

interface Props {
  item: BuyingOrderItem | null;
  onClose: () => void;
  onUpdated: () => void;
}

export const RefundModal: React.FC<Props> = ({ item, onClose, onUpdated }) => {
  const [form, setForm] = useState({
    status: "",
    amount: "",
    method: "",
    message: "",
  });
  const set = (patch: Partial<typeof form>) =>
    setForm((prev) => ({ ...prev, ...patch }));
  const [updateRefund, { loading }] = useMutation(
    ADMIN_UPDATE_BUYING_ITEM_REFUND,
  );

  useEffect(() => {
    setForm({
      status: "",
      amount: item?.refundAmount ? String(item.refundAmount) : "",
      method: item?.refundMethod ?? "",
      message: item?.refundMessage ?? "",
    });
  }, [item]);

  const submit = async () => {
    if (!item || !form.status) return;
    try {
      await updateRefund({
        variables: {
          input: {
            itemId: item.id,
            status: form.status,
            amount: form.amount ? Number(form.amount) : undefined,
            method: form.method.trim() || undefined,
            message: form.message.trim() || undefined,
          },
        },
      });
      toast.success("Refund updated");
      onUpdated();
      onClose();
    } catch (e) {
      toast.error((e as Error).message || "Could not update the refund");
    }
  };

  return (
    <Modal
      isOpen={!!item}
      onClose={onClose}
      title="Update Refund"
      description={item?.productName}
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button onClick={submit} disabled={!form.status || loading}>
            {loading ? "Saving…" : "Save"}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
          This only saves the refund status. It does not send any money. Please
          send the refund from Razorpay or Snapmint first.
        </p>
        <div className="flex flex-col gap-1.5">
          <Label>New Refund Status</Label>
          <select
            title="refund status"
            value={form.status}
            onChange={(e) => set({ status: e.target.value })}
            className={selectClass}
          >
            <option value="">Select status</option>
            {(REFUND_NEXT[item?.refundStatus ?? ""] ?? []).map((s) => (
              <option key={s} value={s}>
                {labelOf(s)}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>Refund Amount (₹)</Label>
          <Input
            type="number"
            min={0}
            value={form.amount}
            onChange={(e) => set({ amount: e.target.value })}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>Refund Method (optional)</Label>
          <Input
            value={form.method}
            onChange={(e) => set({ method: e.target.value })}
            placeholder="Razorpay, UPI, bank transfer…"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>Note (optional)</Label>
          <Input
            value={form.message}
            onChange={(e) => set({ message: e.target.value })}
          />
        </div>
      </div>
    </Modal>
  );
};
