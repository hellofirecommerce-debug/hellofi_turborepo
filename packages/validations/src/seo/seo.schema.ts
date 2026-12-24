import * as z from "zod";

/** Words staff can put in a text; each page fills in its own value. */
export const SEO_WORDS = {
  category: "Category, e.g. Mobile Phones",
  brand: "Brand, e.g. Apple",
  model: "Product name, e.g. Apple iPhone 15",
  ram: "RAM, e.g. 8GB",
  storage: "Storage, e.g. 128GB",
  condition: "Condition, e.g. Good",
  price: "Price of the product, or the price range of a price page",
  system: "System, e.g. Android",
  used: 'Shows "Used", and nothing for new products',
} as const;

export type SeoWord = keyof typeof SEO_WORDS;
export type SeoWordValues = Partial<Record<SeoWord, string>>;

export interface SeoTexts {
  metaTitle: string;
  metaDescription: string;
  h1: string;
  /** show the page on Google */
  indexable: boolean;
}

interface SeoPageTypeInfo {
  key: string;
  label: string;
  group: "Main" | "Sell" | "Buy";
  /** words that have a value on this kind of page */
  words: SeoWord[];
  /** used for the preview of the default format */
  example: { path: string; words: SeoWordValues };
  defaults: SeoTexts;
}

/**
 * Every kind of page the admin can write SEO text for, with the text used
 * until staff change it.
 */
export const SEO_PAGE_TYPES = [
  {
    key: "HOME",
    label: "Home page",
    group: "Main",
    words: [],
    example: { path: "/", words: {} },
    defaults: {
      metaTitle: "Buy & Sell Used Phones, Laptops & Gadgets | HelloFi",
      metaDescription:
        "Buy quality-checked used phones, laptops, tablets and smartwatches, or sell your old device online at a fair price with HelloFi.",
      h1: "#1 Platform to Buy & Sell Preowned Gadgets",
      indexable: true,
    },
  },
  {
    key: "STORIES",
    label: "Stories list",
    group: "Main",
    words: [],
    example: { path: "/stories", words: {} },
    defaults: {
      metaTitle: "Stories: Buying Guides & Selling Tips | HelloFi",
      metaDescription:
        "Guides, tips and real experiences for buying and selling pre-owned phones, laptops and gadgets.",
      h1: "Guides, Stories & Real Experiences",
      indexable: true,
    },
  },
  {
    key: "SELL_CATEGORY",
    label: "Sell – Category",
    group: "Sell",
    words: ["category"],
    example: {
      path: "/sell-old-mobile-phone",
      words: { category: "Mobile Phone" },
    },
    defaults: {
      metaTitle: "Sell Old {category} Online at Best Price | HelloFi",
      metaDescription:
        "Sell your old {category} online with HelloFi. Choose your model, answer a few questions, get a price and book a pickup.",
      h1: "Sell Old {category}",
      indexable: true,
    },
  },
  {
    key: "SELL_BRAND",
    label: "Sell – Brand",
    group: "Sell",
    words: ["brand", "category"],
    example: {
      path: "/sell-old-mobile-phone/apple",
      words: { brand: "Apple", category: "Mobile Phone" },
    },
    defaults: {
      metaTitle: "Sell Old {brand} {category} Online | HelloFi",
      metaDescription:
        "Sell your old {brand} {category} at HelloFi. Select your model, check its price online and book a pickup.",
      h1: "Sell Old {brand} {category}",
      indexable: true,
    },
  },
  {
    key: "SELL_PRODUCT",
    label: "Sell – Model",
    group: "Sell",
    words: ["model", "brand", "category", "price"],
    example: {
      path: "/sell-old-mobile-phone/apple/apple-iphone-17",
      words: {
        model: "Apple iPhone 17",
        brand: "Apple",
        category: "Mobile Phone",
        price: "₹52,000",
      },
    },
    defaults: {
      metaTitle: "Sell Old {model} at Best Price | HelloFi",
      metaDescription:
        "Check the resale price of your old {model}. Get a quote for up to {price} and book a pickup with HelloFi.",
      h1: "Sell Old {model}",
      indexable: true,
    },
  },
  {
    key: "SELL_VARIANT",
    label: "Sell – Storage / RAM",
    group: "Sell",
    words: ["model", "brand", "category", "ram", "storage", "price"],
    example: {
      path: "/sell-old-mobile-phone/samsung/samsung-galaxy-s23-8-gb-256-gb",
      words: {
        model: "Samsung Galaxy S23",
        brand: "Samsung",
        category: "Mobile Phone",
        ram: "8GB",
        storage: "256GB",
        price: "₹24,000",
      },
    },
    defaults: {
      metaTitle: "Sell {model} ({ram}/{storage}) Online | HelloFi",
      metaDescription:
        "Check the resale price of your old {model} ({ram}/{storage}). Get a quote for up to {price} and book a pickup with HelloFi.",
      h1: "Sell Old {model} ({ram}/{storage})",
      indexable: true,
    },
  },
  {
    key: "BUY_HOME",
    label: "Buy – All gadgets",
    group: "Buy",
    words: [],
    example: { path: "/buy-used-gadgets", words: {} },
    defaults: {
      metaTitle: "Buy Used Gadgets Online in India | HelloFi",
      metaDescription:
        "Buy used phones, laptops, tablets and smartwatches online at HelloFi. Quality-checked preowned gadgets at lower prices. Shop now.",
      h1: "Buy Used Gadgets",
      indexable: true,
    },
  },
  {
    key: "BUY_CATEGORY",
    label: "Buy – Category",
    group: "Buy",
    words: ["category"],
    example: {
      path: "/buy-used-mobile-phones",
      words: { category: "Mobile Phones" },
    },
    defaults: {
      metaTitle: "Buy Used {category} Online in India | HelloFi",
      metaDescription:
        "Shop used {category} from top brands at HelloFi. Quality-checked, with clear condition grades. Compare prices and buy online.",
      h1: "Buy Used {category}",
      indexable: true,
    },
  },
  {
    key: "BUY_PRODUCT",
    label: "Buy – Product",
    group: "Buy",
    words: [
      "used",
      "model",
      "brand",
      "category",
      "ram",
      "storage",
      "condition",
      "price",
    ],
    example: {
      path: "/buy-used-mobile-phones/old-apple-iphone-15",
      words: {
        used: "Used",
        model: "Apple iPhone 15",
        brand: "Apple",
        category: "Mobile Phones",
        storage: "128GB",
        condition: "Good",
        price: "₹42,999",
      },
    },
    defaults: {
      metaTitle: "Buy {used} {model} {storage} at Best Price | HelloFi",
      metaDescription:
        "Buy {used} {model} {storage} in {condition} condition for {price} at HelloFi. Quality-checked, with clear condition details. Order online.",
      h1: "{used} {model} ({storage})",
      indexable: true,
    },
  },
  {
    key: "BUY_LISTING",
    label: "Buy – All products",
    group: "Buy",
    words: ["category"],
    example: {
      path: "/buy-used-gadgets/products",
      words: { category: "Gadgets" },
    },
    defaults: {
      metaTitle: "All Used {category} for Sale | HelloFi",
      metaDescription:
        "See all used {category} in stock at HelloFi. Filter by brand, storage, condition and price, and order your preowned device online.",
      h1: "All Used {category}",
      indexable: true,
    },
  },
  {
    key: "BUY_BRAND",
    label: "Buy – Shop by brand",
    group: "Buy",
    words: ["brand", "category"],
    example: {
      path: "/buy-used-gadgets/products?brand=apple",
      words: { brand: "Apple", category: "Gadgets" },
    },
    defaults: {
      metaTitle: "Buy Used {brand} {category} Online | HelloFi",
      metaDescription:
        "Buy used {brand} {category} at HelloFi. Compare models, storage, condition and price, and order your preowned device online.",
      h1: "Buy Used {brand} {category}",
      indexable: true,
    },
  },
  {
    key: "BUY_PRICE",
    label: "Buy – Shop by price",
    group: "Buy",
    words: ["price", "category"],
    example: {
      path: "/buy-used-gadgets/products?price_max=15000",
      words: { price: "Under ₹15,000", category: "Gadgets" },
    },
    defaults: {
      metaTitle: "Used {category} {price} | HelloFi",
      metaDescription:
        "Shop used {category} {price} at HelloFi. Compare brands, storage and condition, and order your preowned device online.",
      h1: "Used {category} {price}",
      indexable: true,
    },
  },
  {
    key: "BUY_OS",
    label: "Buy – Shop by system",
    group: "Buy",
    words: ["system", "category"],
    example: {
      path: "/buy-used-gadgets/products?os=android",
      words: { system: "Android", category: "Gadgets" },
    },
    defaults: {
      metaTitle: "Buy Used {system} {category} Online | HelloFi",
      metaDescription:
        "Buy used {system} {category} at HelloFi. Compare models, storage, condition and price, and order your preowned device online.",
      h1: "Buy Used {system} {category}",
      // the product list does not filter by system yet
      indexable: false,
    },
  },
  {
    key: "BUY_FILTERS",
    label: "Buy – Many filters",
    group: "Buy",
    words: ["category"],
    example: {
      path: "/buy-used-mobile-phones/products?brand=apple&price_max=30000",
      words: { category: "Mobile Phones" },
    },
    defaults: {
      metaTitle: "Buy Used {category} Online | HelloFi",
      metaDescription:
        "Shop used {category} at HelloFi. Compare brands, storage, condition and price, and order your preowned device online.",
      h1: "Buy Used {category}",
      // thousands of near-identical pages
      indexable: false,
    },
  },
] as const satisfies readonly SeoPageTypeInfo[];

export type SeoPageType = (typeof SEO_PAGE_TYPES)[number]["key"];

export const SEO_PAGE_TYPE_KEYS = SEO_PAGE_TYPES.map((t) => t.key) as [
  SeoPageType,
  ...SeoPageType[],
];

export const getSeoPageType = (
  key: SeoPageType,
): SeoPageTypeInfo & { key: SeoPageType } =>
  SEO_PAGE_TYPES.find((t) => t.key === key)!;

/** Fills the words in; a word without a value disappears cleanly. */
export const fillSeoWords = (text: string, words: SeoWordValues): string =>
  (words.price
    ? text
    : text.replace(/\s*\b(for up to|up to|for|at|from)\s+\{price\}/gi, "")
  )
    .replace(/\{(\w+)\}/g, (_, word: string) => words[word as SeoWord] ?? "")
    .replace(/\(\s*\/\s*/g, "(") // "(/256GB)" → "(256GB)"
    .replace(/\s*\/\s*\)/g, ")")
    .replace(/\(\s*\)/g, "")
    .replace(/\s+/g, " ")
    .replace(/\s+([,.!?)])/g, "$1")
    .replace(/\|\s*\|/g, "|")
    .replace(/^[\s|,/–-]+|[\s|,/–-]+$/g, "");

const unknownWords = (type: SeoPageType, text: string) => {
  const allowed: string[] = getSeoPageType(type).words;
  return [...text.matchAll(/\{([^{}]*)\}/g)]
    .map((m) => m[1]!)
    .filter((word) => !allowed.includes(word));
};

/** null = fine, otherwise what is wrong with the words in this text */
export const seoWordsError = (
  type: SeoPageType,
  text: string,
): string | null => {
  const wrong = unknownWords(type, text);
  if (wrong.length) return `{${wrong[0]}} can't be used on this kind of page`;
  if (/[{}]/.test(text.replace(/\{[^{}]*\}/g, "")))
    return "A { or } is missing";
  return null;
};

export const SEO_LIMITS = { metaTitle: 150, metaDescription: 400, h1: 150 };

const checkWords = (
  data: {
    pageType: SeoPageType;
    metaTitle?: string | null;
    metaDescription?: string | null;
    h1?: string | null;
  },
  ctx: z.RefinementCtx,
) => {
  for (const field of ["metaTitle", "metaDescription", "h1"] as const) {
    const message = seoWordsError(data.pageType, data[field] ?? "");
    if (message)
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: [field], message });
  }
};

const pageTypeSchema = z.enum(SEO_PAGE_TYPE_KEYS);

export const seoTemplateSchema = z
  .object({
    pageType: pageTypeSchema,
    metaTitle: z
      .string()
      .trim()
      .min(1, "Meta title is required")
      .max(SEO_LIMITS.metaTitle),
    metaDescription: z
      .string()
      .trim()
      .min(1, "Meta description is required")
      .max(SEO_LIMITS.metaDescription),
    h1: z.string().trim().min(1, "H1 is required").max(SEO_LIMITS.h1),
    indexable: z.boolean(),
  })
  .superRefine(checkWords);

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullish()
    .transform((v) => v || null);

/** empty field = the default format is used for it */
export const seoPageSchema = z
  .object({
    pageType: pageTypeSchema,
    metaTitle: optionalText(SEO_LIMITS.metaTitle),
    metaDescription: optionalText(SEO_LIMITS.metaDescription),
    h1: optionalText(SEO_LIMITS.h1),
    indexable: z
      .boolean()
      .nullish()
      .transform((v) => v ?? null),
  })
  .superRefine(checkWords);
