// lib/types/buying/cart.types.ts — shape returned by getMyCart / cart mutations
import type {
  BuyingConditionValue,
  BuyingWarrantyValue,
} from "./buyingProductDetails.types";

export interface CartItem {
  id: string;
  variantId: string;
  quantity: number;
  isSelected: boolean;
  isAvailable: boolean;
  availableQuantity: number;
  exceedsStock: boolean;
  billableQuantity: number;
  productName: string;
  productSlug: string;
  categorySeoName?: string | null;
  variantSubtitle: string;
  sku: string;
  color?: string | null;
  storage?: string | null;
  ram?: string | null;
  condition: BuyingConditionValue;
  warrantyType: BuyingWarrantyValue;
  image?: string | null;
  price: number;
  mrp: number;
  lineTotal: number;
  lineMrp: number;
}

export interface CartSummary {
  selectedCount: number;
  totalMrp: number;
  discountOnMrp: number;
  couponDiscount: number;
  platformFee: number;
  deliveryCharges: number;
  totalAmount: number;
}

export interface Cart {
  id: string;
  count: number;
  items: CartItem[];
  summary: CartSummary;
}
