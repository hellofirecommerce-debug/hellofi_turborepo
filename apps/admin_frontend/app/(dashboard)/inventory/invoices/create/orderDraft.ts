import type { InvoiceCompanySettings } from "../../settings/types";
import { getInvoiceTotals } from "../../../../../lib/utils/invoiceItems";
import type { InvoiceData } from "./page";

/** a delivered website order, from adminBuyingOrderInvoiceDraft */
export interface OrderInvoiceDraft {
  orderId: string;
  orderNo: string;
  clientName: string;
  clientAddress: string;
  clientEmail: string;
  clientContact: string;
  clientGstin?: string | null;
  isInsideState: boolean;
  paidBy?: string | null;
  splitPaymentDetails?: string | null;
  warrantyType?: string | null;
  items: {
    inventoryProductId?: string | null;
    product: string;
    serialNumber?: string | null;
    qty: number;
    rate: number;
    discount: number;
  }[];
}

const HELLOFI_MONTHS = 3;

/** puts the order into the invoice form; staff still check it and add the GST */
export function fillFromOrder(
  form: InvoiceData,
  order: OrderInvoiceDraft,
  settings: InvoiceCompanySettings,
): InvoiceData {
  const items: InvoiceData["items"] = order.items.map((i, index) => ({
    id: `${order.orderId}-${index}`,
    inventoryProductId: i.inventoryProductId ?? undefined,
    product: i.product,
    serialNumber: i.serialNumber ?? "",
    hsnSac: "",
    qty: i.qty,
    uom: "Nos",
    rate: i.rate,
    total: i.qty * i.rate,
    discount: i.discount,
    gross: i.qty * i.rate - i.discount,
    gstAmount: 0,
    cgstPercent: 0,
    cgstAmount: 0,
    sgstPercent: 0,
    sgstAmount: 0,
    igstPercent: 0,
    igstAmount: 0,
    sortOrder: index,
  }));
  const totals = getInvoiceTotals(items, order.isInsideState);
  const warranty =
    order.warrantyType === "HELLOFI_WARRANTY"
      ? {
          warrantyType: "hellofi" as const,
          warrantyMonths: HELLOFI_MONTHS,
          terms: settings.defaultInvoiceTermsHellofi.replace(
            "{months}",
            String(HELLOFI_MONTHS),
          ),
        }
      : order.warrantyType === "NO_WARRANTY"
        ? {
            warrantyType: "none" as const,
            warrantyMonths: null,
            terms: settings.defaultInvoiceTermsNone,
          }
        : {
            warrantyType: "brand" as const,
            warrantyMonths: null,
            terms: settings.defaultInvoiceTermsBrand,
          };

  return {
    ...form,
    ...totals,
    amountPaid: totals.totalAmount,
    billingAddress: {
      name: order.clientName,
      address: order.clientAddress,
      email: order.clientEmail,
      contactNumber: order.clientContact,
      gstNumber: order.clientGstin ?? "",
      isInsideBangalore: order.isInsideState,
      paidBy: order.paidBy ?? "",
      splitPaymentDetails: order.splitPaymentDetails ?? "",
    },
    warrantyType: warranty.warrantyType,
    warrantyMonths: warranty.warrantyMonths,
    items,
    additionalInfo: {
      invoiceTerms: warranty.terms,
      bankDetails: settings.defaultBankDetails,
    },
  };
}
