// Website addresses ↔ SEO pages. Mirrors lib/constants/routes.ts of the website.

export const BUY_SECTIONS = [
  { key: "gadgets", category: null, name: "Gadgets" },
  { key: "mobile-phones", category: "mobile-phone", name: "Mobile Phones" },
  { key: "laptops", category: "laptop", name: "Laptops" },
  { key: "tablets", category: "tablet", name: "Tablets" },
  { key: "smartwatches", category: "smart-watch", name: "Smartwatches" },
  { key: "accessories", category: "other-accessories", name: "Accessories" },
] as const;

/** /buy-used-accessories has no page of its own: it opens its product list */
export const hasLandingPage = (section: BuySection) =>
  section.key !== "accessories";

export const SELL_SECTIONS = [
  { key: "mobile-phone", name: "Mobile Phone" },
  { key: "laptop", name: "Laptop" },
  { key: "tablet", name: "Tablet" },
  { key: "smart-watch", name: "Smartwatch" },
  { key: "accessories", name: "Accessories" },
] as const;

export type BuySection = (typeof BUY_SECTIONS)[number];
export type SellSection = (typeof SELL_SECTIONS)[number];

/** "Shop by price" links on the website */
export const PRICE_RANGES: PriceRange[] = [
  { max: 10000 },
  { max: 15000 },
  { max: 20000 },
  { max: 30000 },
  { max: 50000 },
  { min: 50000 },
];

export const SYSTEMS: Record<string, string> = {
  ios: "iOS",
  android: "Android",
  windows: "Windows",
  macos: "macOS",
};

export interface PriceRange {
  min?: number;
  max?: number;
}

// listing filters in the order they are written in the address
const FILTERS = [
  "brand",
  "price_min",
  "price_max",
  "os",
  "storage",
  "ram",
  "battery",
  "screenSize",
  "warranty",
] as const;
type Filters = Partial<Record<(typeof FILTERS)[number], string[]>>;

export type SeoAddress =
  | { kind: "home" }
  | { kind: "stories" }
  | { kind: "sellCategory"; section: SellSection }
  | { kind: "sellBrand"; section: SellSection; brand: string }
  | { kind: "sellProduct"; brand: string; slug: string }
  | { kind: "buyCategory"; section: BuySection }
  | { kind: "buyProduct"; slug: string }
  | { kind: "buyListing"; section: BuySection; filters: Filters };

const readFilters = (params: URLSearchParams): Filters => {
  const filters: Filters = {};
  for (const key of FILTERS) {
    let values = params
      .getAll(key)
      .flatMap((v) => v.split(","))
      .map((v) => v.trim())
      .filter(Boolean);
    if (key === "brand" || key === "os")
      values = values.map((v) => v.toLowerCase());
    if (key === "price_min" || key === "price_max")
      values = values.slice(0, 1).filter((v) => Number(v) > 0);
    if (values.length) filters[key] = [...new Set(values)].sort();
  }
  return filters;
};

const OUR_HOST = /^((.+\.)?hellofi\.in|localhost)$/;

/** a full link or just the path → which page it is; null = not one of our SEO pages */
export function parseSeoAddress(link: string): SeoAddress | null {
  let url: URL;
  let parts: string[];
  try {
    url = new URL(link.trim(), "https://hellofi.in");
    parts = url.pathname.split("/").filter(Boolean).map(decodeURIComponent);
  } catch {
    return null;
  }
  const [first = "", second, third] = parts;
  if (!OUR_HOST.test(url.hostname) || parts.length > 3) return null;
  if (!first) return { kind: "home" };
  // single stories have their own texts in Blogs
  if (first === "stories") return second ? null : { kind: "stories" };

  if (first.startsWith("buy-used-")) {
    const section = BUY_SECTIONS.find((s) => first === `buy-used-${s.key}`);
    if (!section || third) return null;
    if (!second)
      return hasLandingPage(section)
        ? { kind: "buyCategory", section }
        : { kind: "buyListing", section, filters: {} };
    if (second.startsWith("old-"))
      return { kind: "buyProduct", slug: second.slice(4) };
    return {
      kind: "buyListing",
      section,
      filters: readFilters(url.searchParams),
    };
  }

  const key = first.replace(/^sell-(old|other)-/, "");
  const section = SELL_SECTIONS.find((s) => s.key === key);
  if (key === first || !section) return null;
  if (!second) return { kind: "sellCategory", section };
  if (!third) return { kind: "sellBrand", section, brand: second };
  return { kind: "sellProduct", brand: second, slug: third };
}

export const sellPath = (section: SellSection) =>
  section.key === "accessories"
    ? "/sell-other-accessories"
    : `/sell-old-${section.key}`;

/** pages below a category always start with sell-old- */
export const sellSubPath = (category: string, ...rest: string[]) =>
  [`/sell-old-${category}`, ...rest].join("/");

export const buyPath = (section: BuySection) => `/buy-used-${section.key}`;

export const listingPath = (section: BuySection, filters: Filters = {}) => {
  const query = FILTERS.filter((key) => filters[key]?.length).map(
    (key) => `${key}=${filters[key]!.map(encodeURIComponent).join(",")}`,
  );
  return `${buyPath(section)}/products${query.length ? `?${query.join("&")}` : ""}`;
};

const rupees = (value: number) =>
  `₹${Math.round(value).toLocaleString("en-IN")}`;

export const formatPrice = rupees;

export const priceRangeLabel = ({ min, max }: PriceRange) =>
  min && max
    ? `${rupees(min)} to ${rupees(max)}`
    : max
      ? `Under ${rupees(max)}`
      : `Above ${rupees(min ?? 0)}`;

// ── Storage / RAM part of a sell address (same rules as the website) ──
export const normalizeSize = (value?: string | null) =>
  (value ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");

const sizeToSlug = (value: string) =>
  normalizeSize(value).replace(/^(\d+)(gb|tb)$/, "$1-$2");

export const variantSlug = (
  productSlug: string,
  ram: string | null | undefined,
  storage: string,
) =>
  [productSlug, ram && sizeToSlug(ram), sizeToSlug(storage)]
    .filter(Boolean)
    .join("-");

export function parseVariantSlug(slug: string) {
  const m = slug.match(/^(.+?)(?:-(\d+)-?(gb))?-(\d+)-?(gb|tb)$/);
  if (!m) return null;
  return {
    baseSlug: m[1]!,
    ramKey: m[2] ? `${m[2]}${m[3]}` : null,
    storageKey: `${m[4]}${m[5]}`,
  };
}
