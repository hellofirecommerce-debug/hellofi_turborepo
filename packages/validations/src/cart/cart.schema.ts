import * as z from "zod";

// max units of one variant per cart line (pre-owned stock is usually 1–few units)
export const MAX_CART_ITEM_QUANTITY = 10;

const quantitySchema = z
  .number()
  .int("Quantity must be a whole number")
  .min(1, "Quantity must be at least 1")
  .max(MAX_CART_ITEM_QUANTITY, `You can add at most ${MAX_CART_ITEM_QUANTITY} units`);

export const addToCartSchema = z.object({
  variantId: z.string().min(1, "Variant is required"),
  quantity: quantitySchema.default(1),
});

export const updateCartItemSchema = z
  .object({
    itemId: z.string().min(1, "Cart item is required"),
    quantity: quantitySchema.optional(),
    // ticked for checkout
    isSelected: z.boolean().optional(),
  })
  .refine((d) => d.quantity !== undefined || d.isSelected !== undefined, {
    message: "Nothing to update",
  });

export type AddToCartInput = z.infer<typeof addToCartSchema>;
export type UpdateCartItemInput = z.infer<typeof updateCartItemSchema>;
