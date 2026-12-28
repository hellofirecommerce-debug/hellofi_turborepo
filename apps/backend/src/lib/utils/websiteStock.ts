// ── Website stock of a phone that is sold in the shop (invoice / "Mark as sold") ──
// Online orders reduce the stock themselves in user.buyingOrder.service.
import prisma from "@repo/db";
import { resetStock } from "../redis/stockGate";

/** In stock = quantity above 0. The one place this rule is written for admin edits. */
export const availabilityFor = (quantity: number) =>
  quantity > 0 ? ("IN_STOCK" as const) : ("OUT_OF_STOCK" as const);

/**
 * The inventory unit was sold → take one unit off the website variant linked to it.
 * At 0 the variant becomes OUT_OF_STOCK. Call it once, when the unit becomes SOLD.
 */
export async function takeSoldUnitOffWebsite(tx: any, inventoryProductId: string) {
  // sold on the website: that order already reduced the stock, the invoice is only its bill
  const soldOnline = await tx.buyingOrderItem.count({
    where: {
      inventoryProductId,
      status: { notIn: ["CANCELLED", "FAILED"] }, // cancelled → back in stock
      order: { payments: { some: { paymentStatus: "SUCCESS" } } },
    },
  });
  if (soldOnline > 0) return;

  await tx.$executeRaw`
    UPDATE "BuyingVariant"
    SET "quantity" = GREATEST("quantity" - 1, 0),
        "availability" = CASE WHEN "quantity" - 1 <= 0
                           THEN 'OUT_OF_STOCK'::"BuyingAvailability" ELSE "availability" END,
        "updatedAt" = now()
    WHERE "inventoryProductId" = ${inventoryProductId}`;
}

/** after the sale is saved: reload the checkout counters of the linked variants */
export async function reloadWebsiteStock(inventoryProductIds: string[]) {
  if (inventoryProductIds.length === 0) return;
  try {
    const variants = await prisma.buyingVariant.findMany({
      where: { inventoryProductId: { in: inventoryProductIds } },
      select: { id: true },
    });
    await resetStock(variants.map((v) => v.id));
  } catch (err) {
    // the sale is saved; the counters expire and reload by themselves
    console.error("website stock reload failed:", (err as Error).message);
  }
}
