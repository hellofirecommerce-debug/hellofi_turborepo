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
