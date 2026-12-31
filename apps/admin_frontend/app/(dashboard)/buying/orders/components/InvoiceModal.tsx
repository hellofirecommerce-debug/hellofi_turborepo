"use client";
import React, { useEffect, useState } from "react";
import { useMutation } from "@apollo/client/react";
import { Button, Modal } from "@repo/ui";
import { toast } from "sonner";
import { ADMIN_UPLOAD_BUYING_ORDER_INVOICE } from "../../../../../lib/graphql/mutations/buyingOrder.mutations";
import type { BuyingOrder } from "../types";

const MAX_BYTES = 5 * 1024 * 1024;

interface Props {
  order: BuyingOrder | null;
  onClose: () => void;
  onUpdated: () => void;
}

export const InvoiceModal: React.FC<Props> = ({
  order,
  onClose,
  onUpdated,
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [upload, { loading }] = useMutation(ADMIN_UPLOAD_BUYING_ORDER_INVOICE);

  useEffect(() => setFile(null), [order]);

  const pick = (picked?: File) => {
    if (picked && picked.type !== "application/pdf")
      return toast.error("Please choose a PDF file");
    if (picked && picked.size > MAX_BYTES)
      return toast.error("The invoice must be 5 MB or smaller");
    setFile(picked ?? null);
  };

  const submit = async () => {
    if (!order || !file) return;
    try {
      await upload({ variables: { orderId: order.id, file } });
      toast.success("Invoice added");
      onUpdated();
      onClose();
    } catch (e) {
      toast.error((e as Error).message || "Could not upload the invoice");
    }
  };

  return (
    <Modal
      isOpen={!!order}
      onClose={onClose}
      title={order?.invoice ? "Replace Invoice" : "Add Invoice"}
      description={order?.orderNo}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button onClick={submit} disabled={!file || loading}>
            {loading ? "Uploading…" : "Upload"}
          </Button>
        </>
      }
    >
      <label className="flex flex-col gap-2 text-sm text-gray-700">
        Invoice PDF (up to 5 MB)
        <input
          key={order?.id}
          type="file"
          accept="application/pdf"
          onChange={(e) => pick(e.target.files?.[0])}
          className="rounded-lg border border-gray-200 p-2 text-sm"
        />
      </label>
      <p className="mt-3 text-xs text-gray-400">
        The customer gets a mail with the link and can download it from My Orders.
      </p>
    </Modal>
  );
};
