import prisma from "@repo/db";
import {
  handleServiceError,
  throwInputError,
  throwNotFoundError,
} from "../../lib/utils/error";
import { validateOrThrow } from "../../lib/utils/validateOrThrow";
import {
  addToCartSchema,
  updateCartItemSchema,
  AddToCartInput,
  UpdateCartItemInput,
  MAX_CART_ITEM_QUANTITY,
} from "@repo/validations";

// ── Charges shown in the order summary ──
const PLATFORM_FEE = 10;
const DELIVERY_CHARGES = 0; // free standard shipping

// everything needed to price + display a cart line, always read live
const itemInclude = {
  variant: {
    include: {
      images: {
        orderBy: [{ isDefault: "desc" as const }, { priority: "asc" as const }],
        take: 1,
      },
      product: {
        select: {
          productName: true,
          slug: true,
          category: { select: { seoName: true } },
        },
      },
    },
  },
};

const availableQty = (v: { quantity: number; reservedQuantity: number }) =>
  Math.max(0, v.quantity - v.reservedQuantity);

const isVariantInStock = (v: {
  availability: string;
  quantity: number;
  reservedQuantity: number;
}) => v.availability === "IN_STOCK" && availableQty(v) > 0;

class UserCartService {
  // ── cart for a user, created on first use ──
  private async ensureCart(userId: string) {
    return prisma.cart.upsert({
      where: { userId },
      update: {},
      create: { userId },
    });
  }

  // ── a cart item, only if it belongs to this user's cart ──
  private async findOwnItem(userId: string, itemId: string) {
    const item = await prisma.cartItem.findFirst({
      where: { id: itemId, cart: { userId } },
      include: { variant: true },
    });
    if (!item) return throwNotFoundError("Cart item not found");
    return item;
  }

  // ── full cart with live prices, stock and order summary ──
  async getCart(userId: string) {
    try {
      const cart = await this.ensureCart(userId);
      const rows = await prisma.cartItem.findMany({
        where: { cartId: cart.id },
        include: itemInclude,
        orderBy: { createdAt: "desc" },
      });

      const items = rows.map((row) => {
        const v = row.variant;
        const available = availableQty(v);
        const inStock = isVariantInStock(v);
        const price = v.price.toNumber();
        const mrp = v.mrp.toNumber();
        // never charge for more units than are actually available
        const billableQty = inStock ? Math.min(row.quantity, available) : 0;

        return {
          id: row.id,
          variantId: v.id,
          quantity: row.quantity,
          isSelected: row.isSelected,
          isAvailable: inStock,
          availableQuantity: available,
          // true when stock dropped below what is in the cart
          exceedsStock: inStock && row.quantity > available,
          productName: v.product.productName,
          productSlug: v.product.slug,
          categorySeoName: v.product.category?.seoName ?? null,
          variantSubtitle: v.variantSubtitle,
          sku: v.sku,
          color: v.color,
          storage: v.storage,
          ram: v.ram,
          condition: v.condition,
          warrantyType: v.warrantyType,
          image: v.images[0]?.md ?? v.images[0]?.lg ?? null,
          price,
          mrp,
          lineTotal: price * billableQty,
          lineMrp: mrp * billableQty,
          billableQuantity: billableQty,
        };
      });

      // ── summary: only ticked, in-stock items ──
      const billable = items.filter((i) => i.isSelected && i.billableQuantity > 0);
      const totalMrp = billable.reduce((s, i) => s + i.lineMrp, 0);
      const itemsTotal = billable.reduce((s, i) => s + i.lineTotal, 0);
      const hasItems = billable.length > 0;
      const platformFee = hasItems ? PLATFORM_FEE : 0;
      const deliveryCharges = hasItems ? DELIVERY_CHARGES : 0;
      const couponDiscount = 0; // coupons are not implemented yet

      return {
        id: cart.id,
        items,
        count: items.reduce((s, i) => s + i.quantity, 0),
        summary: {
          selectedCount: billable.reduce((s, i) => s + i.billableQuantity, 0),
          totalMrp,
          discountOnMrp: Math.max(0, totalMrp - itemsTotal),
          couponDiscount,
          platformFee,
          deliveryCharges,
          totalAmount: Math.max(0, itemsTotal - couponDiscount + platformFee + deliveryCharges),
        },
      };
    } catch (error) {
      handleServiceError(error);
    }
  }

  // ── units in the cart (header badge) ──
  async getCartCount(userId: string) {
    try {
      const agg = await prisma.cartItem.aggregate({
        where: { cart: { userId } },
        _sum: { quantity: true },
      });
      return agg._sum.quantity ?? 0;
    } catch (error) {
      handleServiceError(error);
    }
  }

  // ── add a variant (or more units of it) ──
  async addToCart(userId: string, input: AddToCartInput) {
    try {
      const { variantId, quantity } = validateOrThrow(addToCartSchema, input);

      const variant = await prisma.buyingVariant.findUnique({ where: { id: variantId } });
      if (!variant) return throwNotFoundError("Product variant not found");
      if (!isVariantInStock(variant)) return throwInputError("This product is out of stock");

      const cart = await this.ensureCart(userId);
      const existing = await prisma.cartItem.findUnique({
        where: { cartId_variantId: { cartId: cart.id, variantId } },
      });

      const limit = Math.min(availableQty(variant), MAX_CART_ITEM_QUANTITY);
      const wanted = (existing?.quantity ?? 0) + quantity;
      if (existing && existing.quantity >= limit) {
        return throwInputError(
          limit === 1
            ? "This product is already in your cart"
            : `Only ${limit} unit(s) available — already in your cart`,
        );
      }
      const nextQty = Math.min(wanted, limit);

      if (existing) {
        await prisma.cartItem.update({
          where: { id: existing.id },
          data: { quantity: nextQty, isSelected: true },
        });
      } else {
        await prisma.cartItem.create({
          data: { cartId: cart.id, variantId, quantity: nextQty },
        });
      }

      return this.getCart(userId);
    } catch (error) {
      handleServiceError(error);
    }
  }

  // ── change quantity and/or tick for checkout ──
  async updateCartItem(userId: string, input: UpdateCartItemInput) {
    try {
      const { itemId, quantity, isSelected } = validateOrThrow(updateCartItemSchema, input);
      const item = await this.findOwnItem(userId, itemId);

      if (quantity !== undefined && quantity > item.quantity) {
        const available = availableQty(item.variant);
        if (quantity > available) {
          return throwInputError(
            available === 0 ? "This product is out of stock" : `Only ${available} unit(s) available`,
          );
        }
      }

      await prisma.cartItem.update({
        where: { id: item.id },
        data: {
          ...(quantity !== undefined && { quantity }),
          ...(isSelected !== undefined && { isSelected }),
        },
      });

      return this.getCart(userId);
    } catch (error) {
      handleServiceError(error);
    }
  }

  // ── tick / untick every item ──
  async setAllCartItemsSelected(userId: string, selected: boolean) {
    try {
      await prisma.cartItem.updateMany({
        where: { cart: { userId } },
        data: { isSelected: selected },
      });
      return this.getCart(userId);
    } catch (error) {
      handleServiceError(error);
    }
  }

  async removeCartItem(userId: string, itemId: string) {
    try {
      const item = await this.findOwnItem(userId, itemId);
      await prisma.cartItem.delete({ where: { id: item.id } });
      return this.getCart(userId);
    } catch (error) {
      handleServiceError(error);
    }
  }

  // ── empty the cart (e.g. after an order is placed) ──
  async clearCart(userId: string) {
    try {
      await prisma.cartItem.deleteMany({ where: { cart: { userId } } });
      return this.getCart(userId);
    } catch (error) {
      handleServiceError(error);
    }
  }
}

export default new UserCartService();
