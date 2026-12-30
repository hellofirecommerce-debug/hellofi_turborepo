"use client";
import { useRef } from "react";
import { getInvoiceTotals } from "../../../../../../../lib/utils/invoiceItems";
import { InvoiceData } from "../../page";
import { Accordion, Label } from "@repo/ui";
import { phoneDigits } from "../../../../../../../lib/utils/clientPhone";
import { FormField } from "./FormField";
import { ClientContactField, InvoiceClient } from "./ClientContactField";

interface Props {
  data: InvoiceData;
  onChange: (data: InvoiceData) => void;
  isExpanded: boolean;
  onToggle: () => void;
}

type BillingAddress = InvoiceData["billingAddress"];

const toDetails = (client: InvoiceClient) => ({
  name: client.clientName,
  email: client.clientEmail,
  gstNumber: client.clientGstin ?? "",
  address: client.clientAddress,
});

const selectClass =
  "w-full h-9 px-3 text-sm border border-gray-300 rounded-md bg-white text-gray-900 focus:outline-none focus:ring-[3px] focus:border-[rgb(33,76,123)] focus:ring-[rgb(33,76,123)]/25";

export function ClientDetailsSection({
  data,
  onChange,
  isExpanded,
  onToggle,
}: Props) {
  /** details that were filled in from an older invoice, and for which number */
  const filled = useRef<{
    phone: string;
    details: ReturnType<typeof toDetails>;
  } | null>(null);

  const patch = (changes: Partial<BillingAddress>) => {
    const billingAddress = { ...data.billingAddress, ...changes };
    onChange({
      ...data,
      billingAddress,
      // the location decides between CGST + SGST and IGST
      gstCalculation: getInvoiceTotals(
        data.items,
        billingAddress.isInsideBangalore,
      ).gstCalculation,
    });
  };

  const update = (key: keyof BillingAddress, value: string | boolean) =>
    patch({ [key]: value });

  /** another number = another client: take back what we filled in, not what was typed */
  const changeContact = (contactNumber: string) => {
    const old = filled.current;
    if (!old || old.phone === phoneDigits(contactNumber)) {
      return patch({ contactNumber });
    }
    filled.current = null;
    const keep = (key: keyof typeof old.details) =>
      data.billingAddress[key] === old.details[key]
        ? ""
        : data.billingAddress[key];
    const address = keep("address");
    patch({
      contactNumber,
      name: keep("name"),
      email: keep("email"),
      gstNumber: keep("gstNumber"),
      address,
      ...(!address && { isInsideBangalore: true }),
    });
  };

  const pickClient = (client: InvoiceClient) => {
    const details = toDetails(client);
    filled.current = { phone: phoneDigits(client.clientContact), details };
    patch({
      ...details,
      contactNumber: client.clientContact,
      isInsideBangalore: client.isInsideBangalore,
    });
  };

  /** full number typed: fill only what is still empty */
  const matchClient = (client: InvoiceClient) => {
    const details = toDetails(client);
    const now = data.billingAddress;
    filled.current = { phone: phoneDigits(client.clientContact), details };
    patch({
      name: now.name || details.name,
      email: now.email || details.email,
      gstNumber: now.gstNumber || details.gstNumber,
      address: now.address || details.address,
      // the location belongs to the address
      ...(!now.address && { isInsideBangalore: client.isInsideBangalore }),
    });
  };

  return (
    <Accordion
      title="Client Details"
      isExpanded={isExpanded}
      onToggle={onToggle}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <FormField
          label="Client Name"
          value={data.billingAddress.name}
          onChange={(v) => update("name", v)}
          placeholder="Rahul Sharma"
        />
        <ClientContactField
          value={data.billingAddress.contactNumber}
          onChange={changeContact}
          onPick={pickClient}
          onMatch={matchClient}
        />
        <FormField
          label="Email"
          value={data.billingAddress.email}
          onChange={(v) => update("email", v)}
          placeholder="client@email.com"
        />
        <FormField
          label="GSTIN (optional)"
          value={data.billingAddress.gstNumber}
          onChange={(v) => update("gstNumber", v)}
          placeholder="GST Number"
        />
        <FormField
          label="Address"
          value={data.billingAddress.address}
          onChange={(v) => update("address", v)}
          placeholder="Full address"
          colSpan
        />

        {/* ── Payment Mode ── */}
        <div className="flex flex-col gap-1.5">
          <Label>Payment Mode</Label>
          <select
            title="payment mode"
            value={data.billingAddress.paidBy}
            onChange={(e) => update("paidBy", e.target.value)}
            className={selectClass}
          >
            <option value="">Select payment mode</option>
            <option value="CASH">Cash</option>
            <option value="UPI">UPI</option>
            <option value="CREDIT_CARD">Credit Card</option>
            <option value="DEBIT_CARD">Debit Card</option>
            <option value="SPLIT_PAYMENT">Split Payment</option>
            <option value="RAZORPAY">Razorpay</option>
          </select>
        </div>

        {/* ── Split Payment Details — only if SPLIT_PAYMENT ── */}
        {data.billingAddress.paidBy === "SPLIT_PAYMENT" && (
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <Label>Split Payment Details</Label>
            <input
              placeholder="e.g. 20000 cash + 30000 UPI"
              value={data.billingAddress.splitPaymentDetails}
              onChange={(e) => update("splitPaymentDetails", e.target.value)}
              className={selectClass}
            />
          </div>
        )}

        {/* ── Location ── */}
        <div className="flex flex-col gap-1.5">
          <Label>Location</Label>
          <select
            title="isinsidebangalore"
            value={data.billingAddress.isInsideBangalore ? "inside" : "outside"}
            onChange={(e) =>
              update("isInsideBangalore", e.target.value === "inside")
            }
            className={selectClass}
          >
            <option value="inside">Inside Bangalore (CGST + SGST)</option>
            <option value="outside">Outside Bangalore (IGST)</option>
          </select>
        </div>
      </div>
    </Accordion>
  );
}
