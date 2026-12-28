"use client";
import React, { useState } from "react";
import { Badge, Button, Modal } from "@repo/ui";
import { formatCreatedAt, formatINR } from "../../../../../lib/orders/format";
import type { BuyingOrder, BuyingOrderItem } from "../types";
import { REFUND_NEXT, badgeOf, fileUrl, labelOf } from "../helpers";
import { UpdateItemStatusModal } from "./UpdateItemStatusModal";
import { RefundModal } from "./RefundModal";

interface Props {
  order: BuyingOrder | null;
  onClose: () => void;
  onUpdated: () => void;
  canEdit: boolean;
}

const Fact: React.FC<{ label: string; children: React.ReactNode }> = ({
  label,
  children,
}) => (
  <div>
    <p className="text-xs text-gray-400">{label}</p>
    <p className="text-sm text-gray-800">{children}</p>
  </div>
);

/** every item of the order with its own status, history and refund */
export const OrderItemsModal: React.FC<Props> = ({
  order,
  onClose,
  onUpdated,
  canEdit,
}) => {
  const [statusItem, setStatusItem] = useState<BuyingOrderItem | null>(null);
  const [refundItem, setRefundItem] = useState<BuyingOrderItem | null>(null);
  const childOpen = !!statusItem || !!refundItem;

  return (
    <>
      <Modal
        isOpen={!!order}
        // Escape closes only the popup on top
        onClose={() => !childOpen && onClose()}
        title={`Order Items – ${order?.orderNo ?? ""}`}
        size="full"
      >
        <div className="flex flex-col gap-4">
          {order?.items.map((i) => (
            <div key={i.id} className="rounded-xl border border-gray-200 p-4">
              <div className="flex flex-wrap items-start gap-4">
                {i.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={fileUrl(i.image)}
                    alt=""
                    className="h-16 w-16 rounded-lg border border-gray-100 object-contain"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-gray-900">{i.productName}</p>
                  <p className="text-xs text-gray-400">SKU: {i.sku ?? "—"}</p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={badgeOf(i.status)}>{labelOf(i.status)}</Badge>
                  {canEdit && i.canUpdate && (
                    <Button size="sm" onClick={() => setStatusItem(i)}>
                      Update Status
                    </Button>
                  )}
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
                <Fact label="Brand">{i.brand ?? "—"}</Fact>
                <Fact label="Category">{i.category ?? "—"}</Fact>
                <Fact label="Storage / RAM">
                  {[i.storage, i.ram].filter(Boolean).join(" / ") || "—"}
                </Fact>
                <Fact label="Condition">{labelOf(i.condition)}</Fact>
                <Fact label="Qty">{i.quantity}</Fact>
                <Fact label="Price">{formatINR(i.price)}</Fact>
                <Fact label="Warranty">{labelOf(i.warrantyType)}</Fact>
              </div>

              {i.trackingId && (
                <p className="mt-3 text-sm text-gray-600">
                  Tracking ID: <b>{i.trackingId}</b>
                </p>
              )}

              {i.refundStatus !== "NONE" && (
                <div className="mt-4 flex flex-wrap items-center gap-3 rounded-lg bg-gray-50 px-3 py-2.5 text-sm">
                  <span className="text-gray-600">Refund</span>
                  <Badge variant={badgeOf(i.refundStatus)} size="sm">
                    {labelOf(i.refundStatus)}
                  </Badge>
                  {i.refundAmount != null && <b>{formatINR(i.refundAmount)}</b>}
                  <span className="text-gray-500">
                    {[i.refundReason, i.refundMethod, i.refundMessage]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                  {canEdit && REFUND_NEXT[i.refundStatus] && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setRefundItem(i)}
                    >
                      Update Refund
                    </Button>
                  )}
                </div>
              )}

              {i.statusHistory.length > 0 && (
                <div className="mt-4 border-t border-gray-100 pt-3">
                  <p className="mb-2 text-xs font-semibold text-gray-500">
                    Status History
                  </p>
                  <ol className="flex flex-col gap-2">
                    {i.statusHistory.map((h, n) => (
                      <li key={n} className="flex flex-wrap gap-x-3 text-sm">
                        <span className="w-44 shrink-0 text-gray-400">
                          {formatCreatedAt(h.createdAt)}
                        </span>
                        <span className="font-medium text-gray-800">
                          {labelOf(h.status)}
                        </span>
                        <span className="text-gray-500">
                          {[h.message, h.description]
                            .filter(Boolean)
                            .join(" – ")}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          ))}
        </div>
      </Modal>

      <UpdateItemStatusModal
        item={statusItem}
        onClose={() => setStatusItem(null)}
        onUpdated={onUpdated}
      />
      <RefundModal
        item={refundItem}
        onClose={() => setRefundItem(null)}
        onUpdated={onUpdated}
      />
    </>
  );
};
