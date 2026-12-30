import type { buildListingFilter } from "../../utlils/listingFilter";
import { PHONE_BUDGET_GUIDES } from "./phoneBudgets";
import type { ListingGuide } from "./types";

/** the text written for a product list; undefined = the general text is shown */
export function getListingGuide(
  filter: ReturnType<typeof buildListingFilter>,
): ListingGuide | undefined {
  // sorting shows the same products; any other filter is a different page
  const { categorySlugs, priceMin, priceMax, sort, limit, ...others } = filter;
  if (categorySlugs?.[0] !== "mobile-phone") return undefined;
  if (Object.values(others).some((value) => value !== undefined))
    return undefined;

  const key = [
    priceMin && `price_min=${priceMin}`,
    priceMax && `price_max=${priceMax}`,
  ]
    .filter(Boolean)
    .join("&");
  return PHONE_BUDGET_GUIDES[key];
}
