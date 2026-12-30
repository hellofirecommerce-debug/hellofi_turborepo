"use client";
import { useEffect, useRef, useState } from "react";
import { useDebounce } from "use-debounce";
import { useQuery } from "@apollo/client/react";
import { Input, Label } from "@repo/ui";
import { SEARCH_INVOICE_CLIENTS } from "../../../../../../../lib/graphql/queries/invoice.queries";
import { phoneDigits } from "../../../../../../../lib/utils/clientPhone";

export interface InvoiceClient {
  clientName: string;
  clientContact: string;
  clientEmail: string;
  clientAddress: string;
  clientGstin: string | null;
  isInsideBangalore: boolean;
  invoiceNumber: string;
}

interface Props {
  value: string;
  onChange: (value: string) => void;
  /** a client from an older invoice was clicked */
  onPick: (client: InvoiceClient) => void;
  /** the full number was typed and belongs to one client only */
  onMatch: (client: InvoiceClient) => void;
}

const MIN_DIGITS = 3;

/** Contact number that looks up clients of older invoices while typing */
export function ClientContactField({ value, onChange, onPick, onMatch }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false); // open only after typing
  const digits = phoneDigits(value);
  const [searched] = useDebounce(digits, 300);

  const { data, loading } = useQuery<{ searchInvoiceClients: InvoiceClient[] }>(
    SEARCH_INVOICE_CLIENTS,
    {
      variables: { contact: searched },
      skip: !isOpen || searched.length < MIN_DIGITS,
      fetchPolicy: "network-only",
    },
  );
  // never show the result of a number that is no longer in the box
  const isCurrent = isOpen && searched === digits;
  const clients = (isCurrent && data?.searchInvoiceClients) || [];

  useEffect(() => {
    const [client] = clients;
    if (digits.length !== 10 || clients.length !== 1 || !client) return;
    setIsOpen(false);
    onMatch(client);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, searched, digits]);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) setIsOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  return (
    <div ref={containerRef} className="relative flex flex-col gap-1.5">
      <Label>Contact Number</Label>
      <Input
        type="tel"
        autoComplete="off"
        placeholder="+91 91234 56789"
        value={value}
        onChange={(e) => {
          setIsOpen(true);
          onChange(e.target.value);
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") setIsOpen(false);
        }}
      />
      {isOpen && loading && (
        <div className="absolute right-3 bottom-2.5 w-4 h-4 border-2 border-gray-200 border-t-[rgb(33,76,123)] rounded-full animate-spin" />
      )}

      {clients.length > 0 && (
        <div className="absolute top-full z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
          <p className="px-3 pt-2 pb-1 text-xs text-gray-400">
            From previous invoices
          </p>
          {clients.map((client) => (
            <button
              key={client.invoiceNumber}
              type="button"
              onClick={() => {
                setIsOpen(false);
                onPick(client);
              }}
              className="w-full text-left px-3 py-2 hover:bg-gray-50 transition-colors"
            >
              <span className="block text-sm font-medium text-gray-900">
                {client.clientName} · {client.clientContact}
              </span>
              <span className="block text-xs text-gray-500 truncate">
                {client.invoiceNumber} · {client.clientAddress}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
