"use client";
import React from "react";
import { Badge, Modal } from "@repo/ui";
import { formatCreatedAt, formatINR } from "../../../../../lib/orders/format";
import type { BuyingOrder } from "../types";
import { badgeOf, labelOf } from "../helpers";
import { InfoRow } from "./InfoRow";

export const PaymentInfoModal: React.FC<{
  order: BuyingOrder | null;
  onClose: () => void;
}> = ({ order, onClose }) => (
  <Modal
    isOpen={!!order}
    onClose={onClose}
    title="Payment Information"
    description={order?.orderNo}
    size="xl"
  >
    {order && (
      <div className="flex flex-col gap-5">
        {order.pendingAmount > 0 && (
          <p className="rounded-lg bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
            {formatINR(order.pendingAmount)} is still to be collected.
          </p>
        )}
        {order.payments.length === 0 && (
          <p className="text-sm text-gray-500">No payment was started.</p>
        )}
        {order.payments.map((p) => (
          <div key={p.id} className="rounded-xl border border-gray-200 px-4 py-1">
            <InfoRow label="Status">
              <Badge variant={badgeOf(p.paymentStatus)} size="sm">
                {labelOf(p.paymentStatus)}
              </Badge>
            </InfoRow>
            <InfoRow label="Amount">
              <b>{formatINR(p.amount)}</b>
            </InfoRow>
            <InfoRow label="Payment Type">{labelOf(p.paymentType)}</InfoRow>
            <InfoRow label="Payment Method">{labelOf(p.paymentMethod)}</InfoRow>
            <InfoRow label="Payment Channel">{p.paymentChannel}</InfoRow>
            <InfoRow label="Transaction ID">{p.transactionId}</InfoRow>
            <InfoRow label="Receipt ID">{p.receiptId}</InfoRow>
            {p.razorpayPaymentId && (
              <InfoRow label="Razorpay ID">{p.razorpayPaymentId}</InfoRow>
            )}
            {p.snapmintId && (
              <InfoRow label="Snapmint ID">{p.snapmintId}</InfoRow>
            )}
            <InfoRow label="Message">{p.message}</InfoRow>
            {p.pendingReason && (
              <InfoRow label="Pending Reason">{p.pendingReason}</InfoRow>
            )}
            <InfoRow label="Retry Payment">{p.isRetry ? "Yes" : "No"}</InfoRow>
            <InfoRow label="Processed">{p.processed ? "Yes" : "No"}</InfoRow>
            <InfoRow label="Created At">{formatCreatedAt(p.createdAt)}</InfoRow>
            <InfoRow label="Updated At">{formatCreatedAt(p.updatedAt)}</InfoRow>
          </div>
        ))}
      </div>
    )}
  </Modal>
);
