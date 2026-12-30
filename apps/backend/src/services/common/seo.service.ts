import prisma, { type Prisma } from "@repo/db";
import {
  PAGE_H1,
  SeoPageType,
  SeoTexts,
  SeoWordValues,
  fillSeoWords,
  getSeoPageType,
} from "@repo/validations";
import {
  BUY_SECTIONS,
  BuySection,
  PRICE_RANGES,
  PriceRange,
  SELL_SECTIONS,
  SYSTEMS,
  SellSection,
  buyPath,
  formatPrice,
  listingPath,
  normalizeSize,
  parseSeoAddress,
  parseVariantSlug,
  priceRangeLabel,
  sellPath,
  sellSubPath,
  variantSlug,
} from "../../lib/seo/seoPath";
import { getCachedSeo, setCachedSeo } from "../../lib/redis/seoCache";

/** one page of the website and the values for the words in its texts */
export interface SeoTarget {
  /** the one address this page has for Google */
  path: string;
  pageType: SeoPageType;
  label: string;
  words: SeoWordValues;
  /** price ranges people can type themselves stay hidden from Google */
  unlisted?: boolean;
}

export interface PageSeo extends SeoTexts {
  path: string;
  pageType: SeoPageType;
}

const CONDITIONS: Record<string, string> = {
  BRAND_NEW_UNACTIVATED: "Brand New",
  UNBOXED: "Unboxed",
  SUPERB: "Like New",
  GOOD: "Good",
  FAIR: "Fair",
  PARTIALLY_FAIR: "Partially Fair",
};
const UNUSED_CONDITIONS = ["BRAND_NEW_UNACTIVATED", "UNBOXED"];

// "Apple iPhone 15 (Preowned)" → "Apple iPhone 15"
const NAME_TAG = /\s*\((preowned|pre-owned|used|refurbished|new|unboxed)\)\s*/i;

const sellCategoryName = (seoName: string, name: string) =>
  SELL_SECTIONS.find((s) => s.key === seoName)?.name ?? name;

const buySectionOf = (categorySeoName: string): BuySection =>
  BUY_SECTIONS.find((s) => s.category === categorySeoName) ?? BUY_SECTIONS[0];

// ── What each kind of page looks like ──
export const HOME_TARGET: SeoTarget = {
  path: "/",
  pageType: "HOME",
  label: "Home page",
  words: {},
};

export const STORIES_TARGET: SeoTarget = {
  path: "/stories",
  pageType: "STORIES",
  label: "Stories list",
  words: {},
};

export const sellCategoryTarget = (section: SellSection): SeoTarget => ({
  path: sellPath(section),
  pageType: "SELL_CATEGORY",
  label: `Sell ${section.name}`,
  words: { category: section.name },
});

export const sellBrandTarget = (
  section: SellSection,
  brand: { name: string; seoName: string },
): SeoTarget => ({
  path: sellSubPath(section.key, brand.seoName),
  pageType: "SELL_BRAND",
  label: `Sell ${brand.name} ${section.name}`,
  words: { brand: brand.name, category: section.name },
});

export const buyCategoryTarget = (section: BuySection): SeoTarget => ({
  path: buyPath(section),
  pageType: section.category ? "BUY_CATEGORY" : "BUY_HOME",
  label: `Buy Used ${section.name}`,
  words: section.category ? { category: section.name } : {},
});

export const listingTarget = (section: BuySection): SeoTarget => ({
  path: listingPath(section),
  pageType: "BUY_LISTING",
  label: `All ${section.name}`,
  words: { category: section.name },
});

export const buyBrandTarget = (
  section: BuySection,
  brand: { name: string; seoName: string },
): SeoTarget => ({
  path: listingPath(section, { brand: [brand.seoName] }),
  pageType: "BUY_BRAND",
  label: `${brand.name} ${section.name}`,
  words: { brand: brand.name, category: section.name },
});

export const priceTarget = (
  section: BuySection,
  range: PriceRange,
): SeoTarget => ({
  path: listingPath(section, {
    ...(range.min && { price_min: [String(range.min)] }),
    ...(range.max && { price_max: [String(range.max)] }),
  }),
  pageType: "BUY_PRICE",
  label: `${section.name} ${priceRangeLabel(range)}`,
  words: { category: section.name, price: priceRangeLabel(range) },
  unlisted: !PRICE_RANGES.some(
    (r) => r.min === range.min && r.max === range.max,
  ),
});

export const systemTarget = (section: BuySection, os: string): SeoTarget => ({
  path: listingPath(section, { os: [os] }),
  pageType: "BUY_OS",
  label: `${SYSTEMS[os]} ${section.name}`,
  words: { category: section.name, system: SYSTEMS[os]! },
});

export const sellProductSelect = {
  productName: true,
  productSeoName: true,
  productPrice: true,
  hasVariants: true,
  isConstantRam: true,
  ram: true,
  brand: { select: { name: true, seoName: true } },
  category: { select: { name: true, seoName: true } },
  variants: {
    where: { status: "ACTIVE" },
    select: { ram: true, storage: true, productPrice: true },
  },
} satisfies Prisma.SellingProductSelect;
type SellProduct = Prisma.SellingProductGetPayload<{
  select: typeof sellProductSelect;
}>;

export const sellProductTarget = (product: SellProduct): SeoTarget => {
  const prices = product.hasVariants
    ? product.variants.map((v) => v.productPrice)
    : [product.productPrice ?? 0];
  const highest = Math.max(0, ...prices);
  return {
    path: sellSubPath(
      product.category.seoName,
      product.brand.seoName,
      product.productSeoName,
    ),
    pageType: "SELL_PRODUCT",
    label: `Sell ${product.productName}`,
    words: {
      model: product.productName,
      brand: product.brand.name,
      category: sellCategoryName(
        product.category.seoName,
        product.category.name,
      ),
      ...(highest > 0 && { price: formatPrice(highest) }),
    },
  };
};

export const sellVariantTarget = (
  product: SellProduct,
  variant: SellProduct["variants"][number],
): SeoTarget => {
  const ram = product.isConstantRam ? product.ram : variant.ram;
  const base = sellProductTarget(product);
  return {
    path: sellSubPath(
      product.category.seoName,
      product.brand.seoName,
      variantSlug(product.productSeoName, ram, variant.storage),
    ),
    pageType: "SELL_VARIANT",
    label: `${base.label} ${[ram, variant.storage].filter(Boolean).join("/")}`,
    words: {
      ...base.words,
      ...(ram && { ram }),
      storage: variant.storage,
      price:
        variant.productPrice > 0
          ? formatPrice(variant.productPrice)
          : undefined,
    },
  };
};

export const buyProductSelect = {
  productName: true,
  slug: true,
  manualBrand: true,
  brand: { select: { name: true } },
  category: { select: { seoName: true } },
  variants: {
    select: {
      ram: true,
      storage: true,
      condition: true,
      price: true,
      quantity: true,
      reservedQuantity: true,
      availability: true,
    },
  },
} satisfies Prisma.BuyingProductSelect;
type BuyProduct = Prisma.BuyingProductGetPayload<{
  select: typeof buyProductSelect;
}>;

export const buyProductTarget = (product: BuyProduct): SeoTarget => {
  const section = buySectionOf(product.category.seoName);
  // the variant the page opens with: in stock first, then the cheapest
  const inStock = (v: BuyProduct["variants"][number]) =>
    Number(
      v.availability === "IN_STOCK" && v.quantity - v.reservedQuantity > 0,
    );
  const shown = [...product.variants].sort(
    (a, b) => inStock(b) - inStock(a) || Number(a.price) - Number(b.price),
  )[0];
  const isNew =
    /\((new|unboxed)\)/i.test(product.productName) ||
    (!!shown && UNUSED_CONDITIONS.includes(shown.condition));
  return {
    path: `${buyPath(section)}/old-${product.slug}`,
    pageType: "BUY_PRODUCT",
    label: product.productName,
    words: {
      model: product.productName.replace(NAME_TAG, " ").trim(),
      brand: product.brand?.name ?? product.manualBrand ?? undefined,
      category: section.name,
      used: isNew ? undefined : "Used",
      ...(shown && {
        ram: shown.ram ?? undefined,
        storage: shown.storage ?? undefined,
        condition: CONDITIONS[shown.condition],
        price: formatPrice(Number(shown.price)),
      }),
    },
  };
};

const findBrand = (text: string) =>
  prisma.brand.findFirst({
    where: {
      OR: [
        { seoName: text },
        { name: { equals: text, mode: "insensitive" } },
      ],
    },
    select: { name: true, seoName: true },
  });

/** a link → the page behind it; null when there is no such page */
export async function findSeoTarget(link: string): Promise<SeoTarget | null> {
  const address = parseSeoAddress(link);
  if (!address) return null;

  switch (address.kind) {
    case "home":
      return HOME_TARGET;
    case "stories":
      return STORIES_TARGET;
    case "sellCategory":
      return sellCategoryTarget(address.section);
    case "buyCategory":
      return buyCategoryTarget(address.section);

    case "sellBrand": {
      const brand = await findBrand(address.brand);
      return brand && sellBrandTarget(address.section, brand);
    }

    case "sellProduct": {
      const parsed = parseVariantSlug(address.slug);
      const product = await prisma.sellingProduct.findUnique({
        where: { productSeoName: parsed?.baseSlug ?? address.slug },
        select: sellProductSelect,
      });
      if (!product || product.brand.seoName !== address.brand) return null;
      if (!parsed) return sellProductTarget(product);
      const variant = product.variants.find(
        (v) =>
          normalizeSize(v.storage) === parsed.storageKey &&
          normalizeSize(product.isConstantRam ? product.ram : v.ram) ===
            (parsed.ramKey ?? ""),
      );
      return variant ? sellVariantTarget(product, variant) : null;
    }

    case "buyProduct": {
      const product = await prisma.buyingProduct.findUnique({
        where: { slug: address.slug },
        select: buyProductSelect,
      });
      return product && buyProductTarget(product);
    }

    case "buyListing": {
      const { section, filters } = address;
      const used = Object.keys(filters);
      if (used.length === 0) return listingTarget(section);
      if (used.every((k) => k === "price_min" || k === "price_max"))
        return priceTarget(section, {
          min: Number(filters.price_min?.[0]) || undefined,
          max: Number(filters.price_max?.[0]) || undefined,
        });
      if (used.length === 1 && filters.brand?.length === 1) {
        const brand = await findBrand(filters.brand[0]!);
        if (brand) return buyBrandTarget(section, brand);
      }
      if (used.length === 1 && filters.os?.length === 1) {
        if (SYSTEMS[filters.os[0]!]) return systemTarget(section, filters.os[0]!);
      }
      const path = listingPath(section, filters);
      return {
        path,
        pageType: "BUY_FILTERS",
        label: `${section.name}: ${decodeURIComponent(path.split("?")[1] ?? "")}`,
        words: { category: section.name },
      };
    }
  }
}

/** the text staff wrote for this kind of page, or the built-in one */
export async function getSeoTemplate(type: SeoPageType): Promise<SeoTexts> {
  const saved = await prisma.seoTemplate.findUnique({
    where: { pageType: type },
  });
  return saved ?? getSeoPageType(type).defaults;
}

class SeoService {
  /** SEO text of one page of the website: its own text, else the default */
  async getPageSeo(link: string): Promise<PageSeo | null> {
    if (link.length > 500) return null;
    const cached = await getCachedSeo<PageSeo>(link);
    if (cached) return cached;

    const target = await findSeoTarget(link);
    if (!target) return null;

    const [template, own] = await Promise.all([
      getSeoTemplate(target.pageType),
      prisma.seoPage.findUnique({ where: { path: target.path } }),
    ]);
    const h1 = own?.h1 || PAGE_H1[target.path] || template.h1;
    const { model, brand, category } = target.words;
    const seo: PageSeo = {
      path: target.path,
      pageType: target.pageType,
      metaTitle: fillSeoWords(
        own?.metaTitle || template.metaTitle,
        target.words,
      ),
      metaDescription: fillSeoWords(
        own?.metaDescription || template.metaDescription,
        target.words,
      ),
      // the customer can pick another storage, RAM or condition on a buy
      // product page, so the website fills those words in the heading itself
      h1:
        target.pageType === "BUY_PRODUCT"
          ? h1
              .replaceAll("{model}", model ?? "")
              .replaceAll("{brand}", brand ?? "")
              .replaceAll("{category}", category ?? "")
          : fillSeoWords(h1, target.words),
      indexable: own?.indexable ?? (template.indexable && !target.unlisted),
    };

    // product texts can hold the price, and filter addresses can be anything
    const keep =
      !["BUY_PRODUCT", "BUY_FILTERS"].includes(target.pageType) &&
      !target.unlisted &&
      link === target.path;
    if (keep) await setCachedSeo(link, seo);
    return seo;
  }
}

export default new SeoService();
