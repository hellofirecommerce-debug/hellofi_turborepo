"use client";
import React from "react";
import { Modal } from "@repo/ui";
import type { BuyingOrder } from "../types";
import { labelOf } from "../helpers";
import { InfoRow } from "./InfoRow";

export const CustomerInfoModal: React.FC<{
  order: BuyingOrder | null;
  onClose: () => void;
}> = ({ order, onClose }) => {
  const a = order?.address;
  return (
    <Modal
      isOpen={!!order}
      onClose={onClose}
      title="User Information"
      description={order?.orderNo}
      size="xl"
    >
      {order && a && (
        <>
          <h3 className="text-sm font-semibold text-gray-900">User Details</h3>
          <InfoRow label="Name">{order.customer.name}</InfoRow>
          <InfoRow label="Contact">{order.customer.phone}</InfoRow>
          <InfoRow label="User ID">{order.customer.id}</InfoRow>

          <h3 className="mt-6 text-sm font-semibold text-gray-900">
            Shipping Address
          </h3>
          <InfoRow label="Name">{a.name}</InfoRow>
          <InfoRow label="Contact">{a.contact}</InfoRow>
          <InfoRow label="Alternate Contact">{a.alternateContactNo}</InfoRow>
          <InfoRow label="Email">{a.email}</InfoRow>
          <InfoRow label="Address">{a.address}</InfoRow>
          <InfoRow label="Landmark">{a.landMark}</InfoRow>
          <InfoRow label="City/District">{a.cityDistrict}</InfoRow>
          <InfoRow label="State">{a.state}</InfoRow>
          <InfoRow label="Pin Code">{a.pinCode}</InfoRow>
          {a.gst && <InfoRow label="GST">{a.gst}</InfoRow>}
          <InfoRow label="Address Type">{labelOf(a.addressType)}</InfoRow>
        </>
      )}
    </Modal>
  );
};
