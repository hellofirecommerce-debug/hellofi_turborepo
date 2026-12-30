// lib/utlils/listingFilter.ts
// Address of a product list → filter for the backend. Used for the first page
// (server) and for "load more" (browser), so both always show the same products.

export const LISTING_PAGE_SIZE = 10;

const SYSTEMS = ["ios", "android", "windows", "macos"];

/** ?section=luxe → products picked for that section in the admin panel */
const SECTIONS = [
  "top_selling",
  "gaming_laptops",
  "trending",
  "most_loved",
  "people_love",
  "mega_dhamaka",
  "luxe",
];

type ReadParam = (key: string) => string | null | undefined;

export function buildListingFilter(read: ReadParam, categorySlug?: string) {
  const list = (key: string) => {
    const values = read(key)?.split(",").filter(Boolean);
    return values?.length ? values : undefined;
  };
  const number = (key: string) => {
    const value = Number(read(key));
    return value > 0 && Number.isFinite(value) ? value : undefined;
  };
  const systems = list("os")
    ?.map((s) => s.toLowerCase())
    .filter((s) => SYSTEMS.includes(s));
  const section = read("section")?.toLowerCase();

  return {
    categorySlugs: categorySlug ? [categorySlug] : undefined,
    brands: list("brand"),
    storages: list("storage"),
    rams: list("ram"),
    battery: list("battery"),
    screenSizes: list("screenSize"),
    warrantyTypes: list("warranty"),
    systems: systems?.length ? systems : undefined,
    section:
      section && SECTIONS.includes(section) ? section.toUpperCase() : undefined,
    batteryMin: number("battery_min"),
    ramMin: number("ram_min"),
    cameraMin: number("camera_min"),
    priceMin: number("price_min"),
    priceMax: number("price_max"),
    sort: read("sort")?.toUpperCase() || undefined,
    limit: LISTING_PAGE_SIZE,
  };
}
