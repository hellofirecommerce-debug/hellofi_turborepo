import prisma from "@repo/db";
import {
  handleServiceError,
  throwNotFoundError,
  throwInputError,
} from "../../lib/utils/error";

import {
  productIdsWithCamera,
  systemsWhere,
  valuesFrom,
} from "../../lib/utils/buyingFilters";

const SECTION_LIMIT = 10;
const PER_CATEGORY_LIMIT = 2;
const EXCLUDED_CATEGORY_SLUGS = ["mac"];

export type BuyingProductSection =
  | "TOP_SELLING"
  | "TOP_SELLING_APPLE"
  | "TOP_SELLING_NON_APPLE"
  | "GAMING_LAPTOPS"
  | "TRENDING"
  | "MOST_LOVED"
  | "PEOPLE_LOVE"
  | "MEGA_DHAMAKA"
  | "LUXE";

// ── A variant is in stock only when it is marked IN_STOCK and has free units
//    (quantity − reservedQuantity > 0). Same rule as the product page, cart and
//    checkout, so listings never show something that can't be bought ──
const IN_STOCK_VARIANT = {
  availability: "IN_STOCK" as const,
  quantity: { gt: prisma.buyingVariant.fields.reservedQuantity },
};

const buyingProductInclude = {
  brand: true,
  category: true,
  variants: {
    where: IN_STOCK_VARIANT,
    orderBy: { price: "asc" as const },
    take: 1,
    include: {
      images: {
        where: { isDefault: true },
        orderBy: { priority: "asc" as const },
      },
    },
  },
};

function buildSectionWhere(section: BuyingProductSection) {
  switch (section) {
    case "TOP_SELLING":
      return { isTopSelling: true };
    case "TOP_SELLING_APPLE":
      return {
        isTopSelling: true,
        brand: { name: { equals: "Apple", mode: "insensitive" as const } },
      };
    case "TOP_SELLING_NON_APPLE":
      return {
        isTopSelling: true,
        NOT: {
          brand: { name: { equals: "Apple", mode: "insensitive" as const } },
        },
      };
    case "GAMING_LAPTOPS":
      return { isGaming: true };
    case "TRENDING":
      return { isTrending: true };
    case "MEGA_DHAMAKA":
      return { isMegaDhamaka: true };
    case "MOST_LOVED":
      return { featuredSection: "MOST_LOVED" };
    case "PEOPLE_LOVE":
      return { featuredSection: "PEOPLE_LOVE" };
    case "LUXE":
      return { isLuxe: true };
    default:
      throwInputError(`Unknown section: ${section}`);
      return {};
  }
}

function toCard(p: any) {
  const variant = p.variants[0]!;
  return {
    id: p.id,
    productName: p.productName,
    productSubtitle: p.productSubtitle,
    slug: p.slug,
    brandId: p.brandId,
    manualBrand: p.manualBrand,
    categoryId: p.categoryId,
    brand: p.brand,
    category: p.category,
    price: variant.price,
    mrp: variant.mrp,
    emiBasePrice: variant.emiBasePrice,
    condition: variant.condition,
    storage: variant.storage,
    warrantyType: variant.warrantyType,
    variantSku: variant.sku,
    image: variant.images[0] ?? null,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  };
}

class UserBuyingProductService {
  async getBuyingProductsBySection(params: {
    section: BuyingProductSection;
    categorySlug?: string;
  }) {
    try {
      const { section, categorySlug } = params;
      const sectionWhere: any = buildSectionWhere(section);

      // ── Category scoped: single category, capped to SECTION_LIMIT ──
      if (categorySlug) {
        const category = await prisma.category.findUnique({
          where: { seoName: categorySlug },
        });
        if (!category || category.status !== "ACTIVE") {
          return throwNotFoundError("Category not found");
        }

        const products = await prisma.buyingProduct.findMany({
          where: {
            categoryId: category.id,
            ...sectionWhere,
            variants: { some: IN_STOCK_VARIANT },
          },
          include: buyingProductInclude,
          orderBy: { createdAt: "desc" },
          take: SECTION_LIMIT,
        });

        return products.filter((p) => p.variants.length > 0).map(toCard);
      }

      // ── No category: PER_CATEGORY_LIMIT per active category (excluding EXCLUDED_CATEGORY_SLUGS),
      //     combined result capped to SECTION_LIMIT overall ──
      const categories = await prisma.category.findMany({
        where: {
          status: "ACTIVE",
          seoName: { notIn: EXCLUDED_CATEGORY_SLUGS },
        },
        select: { id: true },
      });

      const perCategoryResults = await Promise.all(
        categories.map((cat) =>
          prisma.buyingProduct.findMany({
            where: {
              categoryId: cat.id,
              ...sectionWhere,
              variants: { some: IN_STOCK_VARIANT },
            },
            include: buyingProductInclude,
            orderBy: { createdAt: "desc" },
            take: PER_CATEGORY_LIMIT,
          }),
        ),
      );

      return perCategoryResults
        .flat()
        .filter((p) => p.variants.length > 0)
        .map(toCard)
        .slice(0, SECTION_LIMIT);
    } catch (error) {
      handleServiceError(error);
    }
  }

  async getInStockBrandIds(categorySlug?: string) {
    try {
      let categoryId: string | undefined;

      if (categorySlug) {
        const category = await prisma.category.findUnique({
          where: { seoName: categorySlug },
        });
        if (!category) return [];
        categoryId = category.id;
      }

      const result = await prisma.buyingProduct.findMany({
        where: {
          ...(categoryId && { categoryId }),
          variants: {
            some: IN_STOCK_VARIANT,
          },
        },
        select: {
          brandId: true,
        },
        distinct: ["brandId"],
      });

      return result
        .map((r) => r.brandId)
        .filter((id): id is string => id !== null);
    } catch (error) {
      console.log("Error fetching in-stock brand ids:", error);
      handleServiceError(error);
    }
  }

  async getAvailableFilters(categorySlugs?: string[]) {
    try {
      let categoryIds: string[] | undefined;

      if (categorySlugs && categorySlugs.length > 0) {
        const categories = await prisma.category.findMany({
          where: {
            seoName: { in: categorySlugs },
            status: "ACTIVE",
          },
        });
        if (categories.length === 0) {
          return throwNotFoundError("Category not found");
        }
        categoryIds = categories.map((c) => c.id);
      }

      const variantWhere: any = {
        ...IN_STOCK_VARIANT,
        ...(categoryIds && { product: { categoryId: { in: categoryIds } } }),
      };

      const productWhere: any = {
        ...(categoryIds && { categoryId: { in: categoryIds } }),
        variants: { some: IN_STOCK_VARIANT },
      };

      const [
        storages,
        rams,
        conditions,
        osList,
        screenSizes,
        processors,
        batteryCapacities,
        warrantyTypes,
        priceAgg,
        brandedProducts,
        productsWithCategory,
      ] = await Promise.all([
        prisma.buyingVariant.findMany({
          where: { ...variantWhere, storage: { not: null } },
          distinct: ["storage"],
          select: { storage: true },
        }),
        prisma.buyingVariant.findMany({
          where: { ...variantWhere, ram: { not: null } },
          distinct: ["ram"],
          select: { ram: true },
        }),
        prisma.buyingVariant.findMany({
          where: variantWhere,
          distinct: ["condition"],
          select: { condition: true },
        }),
        prisma.buyingVariant.findMany({
          where: { ...variantWhere, os: { not: null } },
          distinct: ["os"],
          select: { os: true },
        }),
        prisma.buyingVariant.findMany({
          where: { ...variantWhere, screenSize: { not: null } },
          distinct: ["screenSize"],
          select: { screenSize: true },
        }),
        prisma.buyingVariant.findMany({
          where: { ...variantWhere, processor: { not: null } },
          distinct: ["processor"],
          select: { processor: true },
        }),
        prisma.buyingVariant.findMany({
          where: { ...variantWhere, batteryCapacity: { not: null } },
          distinct: ["batteryCapacity"],
          select: { batteryCapacity: true },
        }),
        prisma.buyingVariant.findMany({
          where: variantWhere,
          distinct: ["warrantyType"],
          select: { warrantyType: true },
        }),
        prisma.buyingVariant.aggregate({
          where: variantWhere,
          _min: { price: true },
          _max: { price: true },
        }),
        // ── Brand lives on BuyingProduct (relation or manualBrand text), not on the variant ──
        prisma.buyingProduct.findMany({
          where: productWhere,
          distinct: ["brandId", "manualBrand"],
          select: {
            brandId: true,
            manualBrand: true,
            brand: { select: { id: true, name: true } },
          },
        }),
        // ── Categories that actually have at least one in-stock product ──
        // Note: intentionally NOT scoped by categoryIds — this always reflects
        // every category with in-stock products, regardless of the current
        // filter selection, so the UI can still show/switch between categories.
        prisma.buyingProduct.findMany({
          where: { variants: { some: IN_STOCK_VARIANT } },
          distinct: ["categoryId"],
          select: {
            category: { select: { id: true, name: true, seoName: true } },
          },
        }),
      ]);

      // ── Merge brand relation + manualBrand into one deduped {id, name} list ──
      const brandMap = new Map<string, { id: string | null; name: string }>();
      for (const p of brandedProducts) {
        if (p.brand) {
          brandMap.set(p.brand.id, { id: p.brand.id, name: p.brand.name });
        } else if (p.manualBrand) {
          brandMap.set(p.manualBrand, { id: null, name: p.manualBrand });
        }
      }

      const categories = productsWithCategory
        .map((p) => p.category)
        .filter(Boolean);

      return {
        categories,
        storages: storages.map((v) => v.storage).filter(Boolean),
        rams: rams.map((v) => v.ram).filter(Boolean),
        conditions: conditions.map((v) => v.condition),
        osList: osList.map((v) => v.os).filter(Boolean),
        screenSizes: screenSizes.map((v) => v.screenSize).filter(Boolean),
        processors: processors.map((v) => v.processor).filter(Boolean),
        batteryCapacities: batteryCapacities
          .map((v) => v.batteryCapacity)
          .filter(Boolean),
        warrantyTypes: warrantyTypes.map((v) => v.warrantyType),
        brands: Array.from(brandMap.values()),
        priceRange: {
          min: priceAgg._min.price?.toNumber() ?? null,
          max: priceAgg._max.price?.toNumber() ?? null,
        },
      };
    } catch (error) {
      console.error("Failed to fetch available filters:", error);
      throw error;
    }
  }

  // UserBuyingProductService — getFilteredBuyingProducts, updated
  async getFilteredBuyingProducts(filter: {
    categorySlugs?: string[];
    brands?: string[];
    storages?: string[];
    rams?: string[];
    battery?: string[];
    screenSizes?: string[];
    warrantyTypes?: string[];
    conditions?: string[];
    osList?: string[];
    systems?: string[];
    section?: BuyingProductSection;
    batteryMin?: number;
    ramMin?: number;
    cameraMin?: number;
    priceMin?: number;
    priceMax?: number;
    sort?: "NEWEST" | "PRICE_ASC" | "PRICE_DESC";
    cursor?: string;
    limit?: number;
  }) {
    try {
      const limit = filter.limit ?? 10;

      let categoryIds: string[] | undefined;
      if (filter.categorySlugs && filter.categorySlugs.length > 0) {
        const categories = await prisma.category.findMany({
          where: { seoName: { in: filter.categorySlugs }, status: "ACTIVE" },
          select: { id: true },
        });
        categoryIds = categories.map((c) => c.id);
      }

      let brandCondition: any = undefined;
      if (filter.brands && filter.brands.length > 0) {
        brandCondition = {
          OR: [
            { brand: { name: { in: filter.brands, mode: "insensitive" } } },
            { brand: { seoName: { in: filter.brands } } },
            { manualBrand: { in: filter.brands, mode: "insensitive" } },
          ],
        };
      }

      const [batteryValues, ramValues, cameraIds] = await Promise.all([
        filter.batteryMin
          ? valuesFrom("batteryCapacity", filter.batteryMin)
          : null,
        filter.ramMin ? valuesFrom("ram", filter.ramMin) : null,
        filter.cameraMin ? productIdsWithCamera(filter.cameraMin) : null,
      ]);

      // each entry has its own OR / AND, so they are kept apart in one AND
      const productConditions = [
        brandCondition,
        filter.systems?.length ? systemsWhere(filter.systems) : null,
        filter.section ? buildSectionWhere(filter.section) : null,
        cameraIds && { id: { in: cameraIds } },
      ].filter(Boolean);

      const variantConditions = [
        batteryValues && { batteryCapacity: { in: batteryValues } },
        ramValues && { ram: { in: ramValues } },
      ].filter(Boolean);

      const variantFilter: any = {
        ...(variantConditions.length && { AND: variantConditions }),
        ...IN_STOCK_VARIANT,
        ...(filter.storages?.length && { storage: { in: filter.storages } }),
        ...(filter.rams?.length && { ram: { in: filter.rams } }),
        ...(filter.battery?.length && {
          batteryCapacity: { in: filter.battery },
        }),
        ...(filter.screenSizes?.length && {
          screenSize: { in: filter.screenSizes },
        }),
        ...(filter.warrantyTypes?.length && {
          warrantyType: { in: filter.warrantyTypes as any },
        }),
        ...(filter.conditions?.length && {
          condition: { in: filter.conditions as any },
        }),
        ...(filter.osList?.length && { os: { in: filter.osList as any } }),
        ...((filter.priceMin !== undefined ||
          filter.priceMax !== undefined) && {
          price: {
            ...(filter.priceMin !== undefined && { gte: filter.priceMin }),
            ...(filter.priceMax !== undefined && { lte: filter.priceMax }),
          },
        }),
      };

      const productWhere: any = {
        ...(categoryIds && { categoryId: { in: categoryIds } }),
        ...(productConditions.length && { AND: productConditions }),
        variants: { some: variantFilter },
      };

      // ── Total count — matches all products regardless of pagination ──
      const total = await prisma.buyingProduct.count({ where: productWhere });

      const isPriceSort =
        filter.sort === "PRICE_ASC" || filter.sort === "PRICE_DESC";

      let pageItems: any[];
      let hasMore: boolean;
      let nextCursor: string | null;

      if (isPriceSort) {
        // ── Price sort across ALL matching products (not just one page):
        //     rank products in the DB by their cheapest matching variant (the
        //     price shown on the card), then page through that ranking.
        //     cursor = offset into the ranking. ──
        const offset = Math.max(0, parseInt(filter.cursor ?? "0", 10) || 0);
        const dir = filter.sort === "PRICE_ASC" ? ("asc" as const) : ("desc" as const);

        const { variants: _variants, ...productScope } = productWhere;
        const ranked = await prisma.buyingVariant.groupBy({
          by: ["productId"],
          where: { ...variantFilter, product: productScope },
          _min: { price: true },
          // productId breaks ties so equal prices never shuffle between pages
          orderBy: [{ _min: { price: dir } }, { productId: "asc" }],
          skip: offset,
          take: limit + 1,
        });

        hasMore = ranked.length > limit;
        const pageIds = ranked.slice(0, limit).map((r) => r.productId);

        const products = await prisma.buyingProduct.findMany({
          where: { id: { in: pageIds } },
          include: {
            brand: true,
            category: true,
            variants: {
              where: variantFilter,
              orderBy: { price: "asc" },
              take: 1,
              include: {
                images: {
                  where: { isDefault: true },
                  orderBy: { priority: "asc" },
                },
              },
            },
          },
        });

        // findMany ignores the id order → put products back in ranked order
        const byId = new Map(products.map((p) => [p.id, p]));
        pageItems = pageIds
          .map((id) => byId.get(id))
          .filter((p): p is NonNullable<typeof p> => !!p && p.variants.length > 0);
        nextCursor = hasMore ? String(offset + limit) : null;
      } else {
        // ── NEWEST — real cursor-based pagination, stable ordering by createdAt+id ──
        const products = await prisma.buyingProduct.findMany({
          where: productWhere,
          include: {
            brand: true,
            category: true,
            variants: {
              where: variantFilter,
              orderBy: { price: "asc" },
              take: 1,
              include: {
                images: {
                  where: { isDefault: true },
                  orderBy: { priority: "asc" },
                },
              },
            },
          },
          orderBy: { createdAt: "desc" },
          take: limit + 1,
          ...(filter.cursor && {
            cursor: { id: filter.cursor },
            skip: 1,
          }),
        });

        hasMore = products.length > limit;
        pageItems = hasMore ? products.slice(0, limit) : products;
        pageItems = pageItems.filter((p) => p.variants.length > 0);
        nextCursor = hasMore
          ? (pageItems[pageItems.length - 1]?.id ?? null)
          : null;
      }

      const items = pageItems.map((p) => {
        const variant = p.variants[0]!;
        return {
          id: p.id,
          productName: p.productName,
          productSubtitle: p.productSubtitle,
          slug: p.slug,
          brand: p.brand,
          manualBrand: p.manualBrand,
          category: p.category,
          price: variant.price,
          mrp: variant.mrp,
          emiBasePrice: variant.emiBasePrice,
          condition: variant.condition,
          storage: variant.storage,
          warrantyType: variant.warrantyType,
          image: variant.images[0] ?? null,
        };
      });

      return { items, nextCursor, hasMore, total };
    } catch (error) {
      console.error("Failed to fetch filtered buying products:", error);
      handleServiceError(error);
    }
  }

  async getProductBySlug(slug: string) {
    try {
      const product = await prisma.buyingProduct.findUnique({
        where: { slug },
        include: {
          brand: true,
          category: true,
          variants: {
            orderBy: [{ price: "asc" }, { id: "asc" }],
            include: {
              // gallery images only — the default (card/thumbnail) image is
              // for listings and is not shown on the product page
              images: {
                where: { isDefault: false },
                orderBy: [{ priority: "asc" }, { createdAt: "asc" }],
              },
            },
          },
          specifications: {
            orderBy: [{ sortOrder: "asc" }, { key: "asc" }],
          },
        },
      });

      if (
        !product ||
        product.category.status !== "ACTIVE" ||
        product.variants.length === 0
      ) {
        return throwNotFoundError("Product not found");
      }

      return {
        ...product,
        variants: product.variants.map((v) => ({
          ...v,
          inventoryProductId: null,
        })),
      };
    } catch (error) {
      handleServiceError(error);
    }
  }
}

export default new UserBuyingProductService();
