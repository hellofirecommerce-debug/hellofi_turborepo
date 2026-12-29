"use client";
import React, { useEffect, useState } from "react";
import { useMutation, useQuery } from "@apollo/client/react";
import { Button, Input, Label, Modal } from "@repo/ui";
import { toast } from "sonner";
import { TimelineSteps } from "../../../../../components/orders/TimelineSteps";
import { selectClass } from "../../../../../components/filters/OrderDateFilter";
import { GET_ADMIN_BUYING_ITEM_TIMELINE } from "../../../../../lib/graphql/queries/buyingOrder.queries";
import { ADMIN_UPDATE_BUYING_ITEM_STATUS } from "../../../../../lib/graphql/mutations/buyingOrder.mutations";
import type { BuyingItemTimeline, BuyingOrderItem } from "../types";
import { labelOf } from "../helpers";

interface Props {
  item: BuyingOrderItem | null;
  onClose: () => void;
  onUpdated: () => void;
}

const EMPTY = { status: "", message: "", description: "", trackingId: "" };

/** moves one item to the next step of its timeline, or cancels it */
export const UpdateItemStatusModal: React.FC<Props> = ({
  item,
  onClose,
  onUpdated,
}) => {
  const [form, setForm] = useState(EMPTY);
  const set = (patch: Partial<typeof EMPTY>) =>
    setForm((prev) => ({ ...prev, ...patch }));

  const { data, error } = useQuery<{
    adminBuyingItemTimeline: BuyingItemTimeline;
  }>(GET_ADMIN_BUYING_ITEM_TIMELINE, {
    variables: { itemId: item?.id },
    skip: !item,
    fetchPolicy: "network-only",
  });
  const [updateStatus, { loading: saving }] = useMutation(
    ADMIN_UPDATE_BUYING_ITEM_STATUS,
  );

  useEffect(() => setForm(EMPTY), [item]);

  const timeline = data?.adminBuyingItemTimeline;
  const next = timeline?.steps.find((s) => s.state === "NEXT");
  const cancelling = form.status === "CANCELLED";
  const canChange = !!next || !!timeline?.canCancel;

  const submit = async () => {
    if (!item || !form.status) return;
    if (cancelling && !form.message.trim()) {
      toast.error("Please write the reason for cancelling");
      return;
    }
    try {
      await updateStatus({
        variables: {
          input: {
            itemId: item.id,
            status: form.status,
            message: form.message.trim() || undefined,
            description: form.description.trim() || undefined,
            trackingId:
              form.status === "SHIPPED"
                ? form.trackingId.trim() || undefined
                : undefined,
          },
        },
      });
      toast.success(cancelling ? "Item cancelled" : "Order status updated");
      onUpdated();
      onClose();
    } catch (e) {
      toast.error((e as Error).message || "Could not update the status");
    }
  };

  return (
    <Modal
      isOpen={!!item}
      onClose={onClose}
      title="Update Order Status"
      description={
        item ? `${item.productName} · SKU: ${item.sku ?? "—"}` : undefined
      }
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          {canChange && (
            <Button onClick={submit} disabled={!form.status || saving}>
              {saving
                ? "Saving…"
                : cancelling
                  ? "Cancel This Item"
                  : "Update Status"}
            </Button>
          )}
        </>
      }
    >
      {error ? (
        <p className="text-sm text-red-600">{error.message}</p>
      ) : !timeline ? (
        <p className="text-sm text-gray-400">Loading timeline…</p>
      ) : (
        <div className="flex flex-col gap-5">
          <TimelineSteps steps={timeline.steps} />

          {!canChange ? (
            <p className="rounded-lg bg-gray-50 px-3 py-2 text-sm text-gray-600">
              {timeline.blockedReason ??
                `There is no next step from "${labelOf(timeline.currentStatus)}".`}
            </p>
          ) : (
            <>
              <div className="flex flex-col gap-1.5">
                <Label>Select New Status</Label>
                <select
                  title="new status"
                  value={form.status}
                  onChange={(e) => set({ status: e.target.value })}
                  className={selectClass}
                >
                  <option value="">Select status</option>
                  {timeline.steps.map((s) => (
                    <option
                      key={s.status}
                      value={s.status}
                      disabled={s.state !== "NEXT"}
                    >
                      {s.label}
                    </option>
                  ))}
                  {timeline.canCancel && (
                    <option value="CANCELLED">Cancel this item</option>
                  )}
                </select>
                <p className="text-xs text-gray-400">
                  Only the next step can be selected. Steps cannot be skipped.
                </p>
              </div>

              {cancelling && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                  This cannot be undone. The product goes back in stock, and the
                  money paid is marked as refund pending. A COD advance is not
                  refunded. The customer gets an email with your reason.
                </p>
              )}

              {form.status === "SHIPPED" && (
                <div className="flex flex-col gap-1.5">
                  <Label>Tracking ID (optional)</Label>
                  <Input
                    value={form.trackingId}
                    onChange={(e) => set({ trackingId: e.target.value })}
                    placeholder="Courier tracking number"
                  />
                </div>
              )}

              <div className="flex flex-col gap-1.5">
                <Label>
                  {cancelling ? "Reason for cancelling" : "Message (optional)"}
                </Label>
                <Input
                  value={form.message}
                  onChange={(e) => set({ message: e.target.value })}
                  placeholder="The customer can see this"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Description (optional)</Label>
                <Input
                  value={form.description}
                  onChange={(e) => set({ description: e.target.value })}
                  placeholder="The customer can see this"
                />
              </div>
            </>
          )}
        </div>
      )}
    </Modal>
  );
};
