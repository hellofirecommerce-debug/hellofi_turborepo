"use client";
import React from "react";
import { Badge, Modal } from "@repo/ui";
import { formatCreatedAt } from "../../../../../lib/orders/format";
import { InfoRow } from "../../../buying/orders/components/InfoRow";
import type { QuoteRequest } from "../types";
import { REPLY_STATUS, formLabel } from "../helpers";
import { messageClass } from "./MessageEditor";

interface Props {
  request: QuoteRequest | null;
  onClose: () => void;
}

export const QuoteCustomerModal: React.FC<Props> = ({ request, onClose }) => (
  <Modal
    isOpen={!!request}
    onClose={onClose}
    title="User Information"
    description={request?.reqNo}
    size="xl"
  >
    {request && (
      <>
        <InfoRow label="Name">{request.name}</InfoRow>
        <InfoRow label="Email">{request.email}</InfoRow>
        <InfoRow label="Contact">{request.phone}</InfoRow>
        <InfoRow label="Pin Code">{request.pinCode}</InfoRow>
      </>
    )}
  </Modal>
);

/** customers paste a shop link as the model */
const modelLink = (model: string) =>
  /^(https?:\/\/|www\.)\S+$/i.test(model)
    ? model.replace(/^www\./i, "https://www.")
    : null;

export const QuoteDeviceModal: React.FC<Props> = ({ request, onClose }) => {
  const link = request && modelLink(request.model);
  return (
    <Modal
      isOpen={!!request}
      onClose={onClose}
      title="Device Information"
      description={request?.reqNo}
      size="xl"
    >
      {request && (
        <>
          <InfoRow label="Product Name">{request.productName}</InfoRow>
          <InfoRow label="Product Type">{request.productType}</InfoRow>
          <InfoRow label="Brand">{request.brand}</InfoRow>
          <InfoRow label="Model">
            {link ? (
              <a
                href={link}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="break-all text-[rgb(33,76,123)] underline"
              >
                {request.model}
              </a>
            ) : (
              request.model
            )}
          </InfoRow>
          <InfoRow label="Storage">{request.storage}</InfoRow>
          <InfoRow label="RAM">{request.ram}</InfoRow>
          <InfoRow label="Current Market Value">
            {formLabel(request.currentMarketValue)}
          </InfoRow>
          <InfoRow label="Age">{formLabel(request.age)}</InfoRow>
          <InfoRow label="Physical Condition">
            {formLabel(request.physicalCondition)}
          </InfoRow>
          <InfoRow label="Accessories">{request.accessories}</InfoRow>
          <InfoRow label="Invoice">
            {formLabel(request.invoiceAvailability)}
          </InfoRow>
          <InfoRow label="More About Device">
            {request.moreAboutDevice}
          </InfoRow>
        </>
      )}
    </Modal>
  );
};

export const QuoteHistoryModal: React.FC<Props> = ({ request, onClose }) => (
  <Modal
    isOpen={!!request}
    onClose={onClose}
    title="Email History"
    description={request ? `${request.reqNo} · ${request.email}` : undefined}
    size="xl"
  >
    <div className="flex max-h-[60vh] flex-col gap-3 overflow-y-auto">
      {request?.replies.map((r) => (
        <div key={r.id} className="rounded-lg border border-gray-200 p-3">
          <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-gray-500">
            <Badge variant={REPLY_STATUS[r.status].badge} size="sm">
              {REPLY_STATUS[r.status].label}
            </Badge>
            {formatCreatedAt(r.createdAt)}
            {r.sentBy && <span>by {r.sentBy}</span>}
          </div>
          {/* cleaned by the backend: only bold, italic, underline and lists */}
          <div
            className={`break-words text-sm text-gray-800 ${messageClass}`}
            dangerouslySetInnerHTML={{ __html: r.message }}
          />
        </div>
      ))}
    </div>
  </Modal>
);
