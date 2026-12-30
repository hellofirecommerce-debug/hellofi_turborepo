import prisma from "@repo/db";

/**
 * Inventory products for a scanned barcode label or a typed Order ID, unsold
 * ones first. The Order ID is HF-482913-K7-30521 (HF-EX-… for exchanges):
 *  - labels hold it without "HF-" / "HF-EX-" and dashes: 482913K730521
 *  - labels printed before that also hold the HF: HF482913K730521
 * Same rule as barcodeValue in the admin panel (inventoryLabel.ts).
 */
export async function findIdsByLabelCode(
  rawCode: string,
  { activeOnly = true } = {},
): Promise<string[]> {
  const code = rawCode.replace(/[^a-z0-9]/gi, "").toUpperCase();
  if (code.length < 8) return []; // never a whole Order ID
  const rows = await prisma.$queryRaw<{ id: string }[]>`
    SELECT "id" FROM "inventory_products"
    WHERE UPPER(REGEXP_REPLACE("orderId", '[^A-Za-z0-9]', '', 'g'))
            IN (${code}, ${"HF" + code}, ${"HFEX" + code})
      AND ("isActive" = true OR ${!activeOnly})
    ORDER BY "isActive" DESC, ("status" = 'SOLD'), "createdAt" DESC`;
  return rows.map((r) => r.id);
}
