interface InvoiceProduct {
  inventoryProductId?: string | null;
  serialNumber?: string | null;
}

// "NA", "-" etc. typed for products without a serial are not compared
const serialKey = (serial?: string | null) => {
  const key = (serial ?? "").trim().toUpperCase();
  return key.length >= 5 && /\d/.test(key) ? key : "";
};

/** row that already has this product (same inventory product or same serial / IMEI), or -1 */
export function findProductRow(
  items: InvoiceProduct[],
  product: InvoiceProduct,
  skipIndex = -1,
) {
  const serial = serialKey(product.serialNumber);
  return items.findIndex(
    (item, i) =>
      i !== skipIndex &&
      ((!!product.inventoryProductId &&
        item.inventoryProductId === product.inventoryProductId) ||
        (!!serial && serialKey(item.serialNumber) === serial)),
  );
}

/**
 * Invoice totals from its items. GST is CGST + SGST inside Bangalore and IGST
 * outside, so this must run again when the items or the location change.
 */
export function getInvoiceTotals(
  items: { gross?: number; gstAmount?: number }[],
  isInsideBangalore: boolean,
) {
  const grossValue = items.reduce((s, i) => s + (Number(i.gross) || 0), 0);
  const taxAmount = items.reduce((s, i) => s + (Number(i.gstAmount) || 0), 0);
  return {
    grossValue,
    taxAmount,
    totalAmount: grossValue + taxAmount,
    gstCalculation: {
      cgst: isInsideBangalore ? taxAmount / 2 : 0,
      sgst: isInsideBangalore ? taxAmount / 2 : 0,
      igst: isInsideBangalore ? 0 : taxAmount,
      total: taxAmount,
    },
  };
}
