"use client";
import React, { useEffect, useState } from "react";
import { useLazyQuery, useMutation } from "@apollo/client/react";
import { Button, Label } from "@repo/ui";
import { toast } from "sonner";
import { TimelineSteps } from "../../../../../components/orders/TimelineSteps";
import { ModalShell } from "./ModalShell";
import { AdminSellingOrder, OrderTimelineState } from "../types";
import { GET_ADMIN_ORDER_TIMELINE } from "../../../../../lib/graphql/queries/sellingOrder.queries";
import { ADMIN_UPDATE_ORDER_TIMELINE_STATUS } from "../../../../../lib/graphql/mutations/sellingOrder.mutations";

interface Props {
  order: AdminSellingOrder | null;
  onClose: () => void;
  onUpdated: () => void;
}

const fieldClass =
  "w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white text-gray-900 focus:outline-none focus:ring-[3px] focus:border-[rgb(33,76,123)] focus:ring-[rgb(33,76,123)]/25";

export const UpdateStatusModal: React.FC<Props> = ({
  order,
  onClose,
  onUpdated,
}) => {
  const [status, setStatus] = useState("");
  const [message, setMessage] = useState("");
  const [finalPrice, setFinalPrice] = useState("");
  const [imei, setImei] = useState("");

  const [fetchTimeline, { data, loading }] = useLazyQuery<{
    adminOrderTimeline: OrderTimelineState;
  }>(GET_ADMIN_ORDER_TIMELINE, { fetchPolicy: "network-only" });

  const [updateStatus, { loading: saving }] = useMutation(
    ADMIN_UPDATE_ORDER_TIMELINE_STATUS,
  );

  useEffect(() => {
    if (order) {
      setStatus("");
      setMessage("");
      setFinalPrice(String(order.quotedPrice || order.quotedPriceBySystem || ""));
      setImei(order.serialOrIMEI ?? "");
      fetchTimeline({ variables: { orderNo: order.orderNo } });
    }
  }, [order, fetchTimeline]);

  const timeline = data?.adminOrderTimeline;
  const hasNext = timeline?.steps.some((s) => s.state === "NEXT") ?? false;

  // the customer is paid: the invoice is made from these values
  const isFinal = status === "paymentcompleted";
  const price = Number(finalPrice);

  const submit = async () => {
    if (!order || !status) return;
    if (isFinal && !(price > 0)) {
      toast.error("Please enter the final price paid to the customer");
      return;
    }
    try {
      await updateStatus({
        variables: {
          orderNo: order.orderNo,
          status,
          message: message.trim() || undefined,
          ...(isFinal && {
            finalPrice: price,
            serialOrIMEI: imei.trim() || undefined,
          }),
        },
      });
      toast.success(
        isFinal
          ? "Order completed. The invoice is being made and mailed to the customer"
          : "Order status updated",
      );
      onUpdated();
      onClose();
    } catch (e: any) {
      toast.error(e?.message ?? "Could not update the status");
    }
  };

  return (
    <ModalShell isOpen={!!order} onClose={onClose} title="Update Order Status">
      {order && (
        <div className="flex flex-col gap-5">
          <div>
            <p className="text-xs font-semibold text-gray-500">
              Current Order Status
            </p>
            <p className="mt-1 text-base font-semibold text-[rgb(33,76,123)]">
              {order.timelineLabel ?? "No timeline"}
            </p>
            <p className="mt-0.5 font-mono text-xs text-gray-400">
              {order.orderNo}
            </p>
          </div>

          {loading && !timeline ? (
            <p className="text-sm text-gray-400">Loading timeline...</p>
          ) : timeline ? (
            <>
              <TimelineSteps steps={timeline.steps} />

              {hasNext ? (
                <>
                  <div className="flex flex-col gap-1.5">
                    <Label>Select New Status</Label>
                    <select
                      title="new status"
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                      className={fieldClass}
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
                    </select>
                    <p className="text-xs text-gray-400">
                      Only the next step can be selected. Steps cannot be
                      skipped.
                    </p>
                  </div>

                  {isFinal && (
                    <div className="flex flex-col gap-3 rounded-lg border border-blue-100 bg-blue-50/50 p-3">
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div className="flex flex-col gap-1.5">
                          <Label htmlFor="final-price">Final Price (₹) *</Label>
                          <input
                            id="final-price"
                            type="number"
                            min={1}
                            value={finalPrice}
                            onChange={(e) => setFinalPrice(e.target.value)}
                            className={fieldClass}
                          />
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <Label htmlFor="final-imei">IMEI / Serial No.</Label>
                          <input
                            id="final-imei"
                            value={imei}
                            onChange={(e) => setImei(e.target.value)}
                            className={fieldClass}
                          />
                        </div>
                      </div>
                      <p className="text-xs text-gray-500">
                        These are printed on the invoice. It is made
                        automatically and the link is mailed to the customer, so
                        please check them first.
                      </p>
                    </div>
                  )}

                  <div className="flex flex-col gap-1.5">
                    <Label>Message (optional)</Label>
                    <textarea
                      rows={2}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Shown to the customer on the timeline"
                      className={fieldClass}
                    />
                  </div>
                </>
              ) : (
                <p className="rounded-lg bg-green-50 px-3 py-2 text-sm font-medium text-green-700">
                  This order&apos;s timeline is complete.
                </p>
              )}
            </>
          ) : null}

          <div className="flex justify-end gap-2">
            <Button variant="outline" size="md" onClick={onClose}>
              Close
            </Button>
            {hasNext && (
              <Button size="md" onClick={submit} disabled={!status || saving}>
                {saving ? "Updating..." : "Update Status"}
              </Button>
            )}
          </div>
        </div>
      )}
    </ModalShell>
  );
};
