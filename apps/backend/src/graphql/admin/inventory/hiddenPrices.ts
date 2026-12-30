import {
  HiddenInventoryPrices,
  hiddenInventoryPrices,
} from "@repo/validations";
import { GraphQLContext } from "../../../types";

/**
 * Inventory prices a super admin has hidden from a staff account.
 * They are removed here, on the server, so they never reach the browser.
 */
const FIELD_GROUP: Record<string, keyof HiddenInventoryPrices> = {
  costPrice: "cost",
  otherCharges: "cost",
  sellingPrice: "selling",
  sellingOtherCharges: "selling",
  expectedListingPrice: "selling",
  receivedInBank: "selling",
  splitPaymentDetails: "selling",
  grossProfit: "margin",
};

export const hiddenFor = (context: GraphQLContext) =>
  hiddenInventoryPrices(context.req?.admin);

const priceField =
  (field: string, group: keyof HiddenInventoryPrices) =>
  (parent: any, _args: unknown, context: GraphQLContext) =>
    hiddenFor(context)[group] ? null : parent[field];

const priceResolvers = (fields: string[]) =>
  Object.fromEntries(fields.map((f) => [f, priceField(f, FIELD_GROUP[f]!)]));

/** every type that carries inventory prices, whichever query returns it */
export const priceTypeResolvers = {
  InventoryProduct: priceResolvers(Object.keys(FIELD_GROUP)),
  InventoryProductForInvoice: priceResolvers(["costPrice", "otherCharges"]),
};

/** sorting by a hidden price would show which product is costlier */
export const withoutHiddenSort = <T extends { sortBy?: string } | undefined>(
  filter: T,
  context: GraphQLContext,
): T => {
  const group = filter?.sortBy ? FIELD_GROUP[filter.sortBy] : undefined;
  return group && hiddenFor(context)[group]
    ? { ...filter, sortBy: undefined, sortOrder: undefined }
    : filter;
};

/** on edit, prices this account can't see always keep their saved value */
export const keepHiddenPrices = (
  input: any,
  saved: any,
  hidden: HiddenInventoryPrices,
) => ({
  ...input,
  ...(hidden.cost && {
    costPrice: Number(saved.costPrice),
    otherCharges: Number(saved.otherCharges),
  }),
  ...(hidden.selling && { expectedListingPrice: undefined }),
});
