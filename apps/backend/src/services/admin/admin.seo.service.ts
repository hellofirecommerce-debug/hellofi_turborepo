import prisma, { type Prisma } from "@repo/db";
import {
  SEO_PAGE_TYPES,
  SEO_PAGE_TYPE_KEYS,
  SeoPageType,
  seoPageSchema,
  seoTemplateSchema,
} from "@repo/validations";
import {
  BUY_SECTIONS,
  hasLandingPage,
  PRICE_RANGES,
  SELL_SECTIONS,
  SYSTEMS,
} from "../../lib/seo/seoPath";
import { refreshSeo } from "../../lib/redis/seoCache";
import { handleServiceError, throwInputError } from "../../lib/utils/error";
import { validateOrThrow } from "../../lib/utils/validateOrThrow";
import {
  HOME_TARGET,
  STORIES_TARGET,
  SeoTarget,
  buyBrandTarget,
  buyCategoryTarget,
  buyProductSelect,
  buyProductTarget,
  findSeoTarget,
  listingTarget,
  priceTarget,
  sellBrandTarget,
  sellCategoryTarget,
  sellProductSelect,
  sellProductTarget,
  sellVariantTarget,
  systemTarget,
} from "../common/seo.service";

interface PagesInput {
  pageType: string;
  search?: string | null;
  /** only pages with their own text */
  customOnly?: boolean | null;
  offset?: number | null;
  limit?: number | null;
}

interface Targets {
  items: SeoTarget[];
  total: number;
}

const SYSTEMS_OF: Record<string, string[]> = {
  gadgets: Object.keys(SYSTEMS),
  "mobile-phones": ["ios", "android"],
  laptops: ["windows", "macos"],
};

const contains = (search: string) => ({
  contains: search,
  mode: "insensitive" as const,
});

const readPageType = (value: string): SeoPageType =>
  SEO_PAGE_TYPE_KEYS.find((key) => key === value) ??
  throwInputError("Unknown page type");

class AdminSeoService {
  // ── Default formats ──
  async getTemplates() {
    const saved = await prisma.seoTemplate.findMany();
    return SEO_PAGE_TYPES.map((type) => {
      const own = saved.find((t) => t.pageType === type.key);
      return {
        pageType: type.key,
        ...type.defaults,
        ...own,
        isChanged: !!own,
      };
    });
  }

  async saveTemplate(input: unknown) {
    try {
      const { pageType, ...texts } = validateOrThrow(seoTemplateSchema, input);
      await prisma.seoTemplate.upsert({
        where: { pageType },
        create: { pageType, ...texts },
        update: texts,
      });
      await refreshSeo();
      return true;
    } catch (error) {
      return handleServiceError(error);
    }
  }

  /** back to the built-in text */
  async resetTemplate(type: string) {
    try {
      const pageType = readPageType(type);
      await prisma.seoTemplate.deleteMany({ where: { pageType } });
      await refreshSeo();
      return true;
    } catch (error) {
      return handleServiceError(error);
    }
  }

  // ── Single pages ──
  async getPages(input: PagesInput) {
    try {
      const pageType = readPageType(input.pageType);
      const search = input.search?.trim() ?? "";
      const offset = Math.max(0, input.offset ?? 0);
      const limit = Math.min(100, Math.max(1, input.limit ?? 10));

      const { items, total } =
        input.customOnly || pageType === "BUY_FILTERS"
          ? await this.customTargets(pageType, search, offset, limit)
          : await this.allTargets(pageType, search, offset, limit);
      return { items: await this.withOwnTexts(items), total };
    } catch (error) {
      return handleServiceError(error);
    }
  }

  /** the page behind a pasted link */
  async getPageByLink(link: string) {
    try {
      const target = await this.requireTarget(link);
      return (await this.withOwnTexts([target]))[0]!;
    } catch (error) {
      return handleServiceError(error);
    }
  }

  async savePage(link: string, input: Record<string, unknown>) {
    try {
      const target = await this.requireTarget(link);
      const { pageType, ...texts } = validateOrThrow(seoPageSchema, {
        ...input,
        pageType: target.pageType,
      });
      if (Object.values(texts).every((v) => v === null))
        throwInputError("Fill at least one field, or use Reset to default");

      const data = { ...texts, pageType, label: target.label };
      await prisma.seoPage.upsert({
        where: { path: target.path },
        create: { path: target.path, ...data },
        update: data,
      });
      await refreshSeo();
      return (await this.withOwnTexts([target]))[0]!;
    } catch (error) {
      return handleServiceError(error);
    }
  }

  /** remove the page's own text; it uses the default format again */
  async resetPage(path: string) {
    try {
      await prisma.seoPage.deleteMany({ where: { path } });
      await refreshSeo();
      return true;
    } catch (error) {
      return handleServiceError(error);
    }
  }

  // ── Helpers ──
  private async requireTarget(link: string): Promise<SeoTarget> {
    const target = link.length <= 500 ? await findSeoTarget(link) : null;
    return (
      target ??
      throwInputError(
        "This link has no SEO text here. Use the home, stories, buy or sell pages; single stories are edited in Blogs.",
      )
    );
  }

  private async withOwnTexts(targets: SeoTarget[]) {
    const saved = await prisma.seoPage.findMany({
      where: { path: { in: targets.map((t) => t.path) } },
    });
    return targets.map((target) => ({
      path: target.path,
      pageType: target.pageType,
      label: target.label,
      unlisted: !!target.unlisted,
      words: Object.entries(target.words)
        .filter(([, value]) => value)
        .map(([word, value]) => ({ word, value })),
      own: saved.find((page) => page.path === target.path) ?? null,
    }));
  }

  private async customTargets(
    pageType: SeoPageType,
    search: string,
    offset: number,
    limit: number,
  ): Promise<Targets> {
    const where: Prisma.SeoPageWhereInput = {
      pageType,
      ...(search && {
        OR: [{ label: contains(search) }, { path: contains(search) }],
      }),
    };
    const [pages, total] = await Promise.all([
      prisma.seoPage.findMany({
        where,
        orderBy: { updatedAt: "desc" },
        skip: offset,
        take: limit,
      }),
      prisma.seoPage.count({ where }),
    ]);
    const items = await Promise.all(
      pages.map(async (page): Promise<SeoTarget> => {
        const target = await findSeoTarget(page.path);
        // the product may be deleted by now: still show it, so it can be reset
        return target?.path === page.path
          ? target
          : { path: page.path, pageType, label: page.label, words: {} };
      }),
    );
    return { items, total };
  }

  private async allTargets(
    pageType: SeoPageType,
    search: string,
    offset: number,
    limit: number,
  ): Promise<Targets> {
    const paging = { skip: offset, take: limit };

    if (pageType === "SELL_PRODUCT") {
      const where: Prisma.SellingProductWhereInput = {
        status: "ACTIVE",
        category: { seoName: { in: SELL_SECTIONS.map((s) => s.key) } },
        ...(search && { productName: contains(search) }),
      };
      const [products, total] = await Promise.all([
        prisma.sellingProduct.findMany({
          where,
          select: sellProductSelect,
          orderBy: [{ productName: "asc" }, { id: "asc" }],
          ...paging,
        }),
        prisma.sellingProduct.count({ where }),
      ]);
      return { items: products.map(sellProductTarget), total };
    }

    if (pageType === "SELL_VARIANT") {
      // "iphone 15 128gb" → every word in the name, RAM or storage
      const where: Prisma.SellingVariantWhereInput = {
        status: "ACTIVE",
        sellingProduct: {
          status: "ACTIVE",
          hasVariants: true,
          category: { seoName: { in: SELL_SECTIONS.map((s) => s.key) } },
        },
        AND: search
          .split(/\s+/)
          .filter(Boolean)
          .map((word) => ({
            OR: [
              { sellingProduct: { productName: contains(word) } },
              { storage: contains(word) },
              { ram: contains(word) },
            ],
          })),
      };
      const [variants, total] = await Promise.all([
        prisma.sellingVariant.findMany({
          where,
          select: {
            ram: true,
            storage: true,
            productPrice: true,
            sellingProduct: { select: sellProductSelect },
          },
          orderBy: [{ sellingProduct: { productName: "asc" } }, { id: "asc" }],
          ...paging,
        }),
        prisma.sellingVariant.count({ where }),
      ]);
      return {
        items: variants.map((v) => sellVariantTarget(v.sellingProduct, v)),
        total,
      };
    }

    if (pageType === "BUY_PRODUCT") {
      const where: Prisma.BuyingProductWhereInput = {
        variants: { some: {} },
        ...(search && { productName: contains(search) }),
      };
      const [products, total] = await Promise.all([
        prisma.buyingProduct.findMany({
          where,
          select: buyProductSelect,
          orderBy: [{ productName: "asc" }, { id: "asc" }],
          ...paging,
        }),
        prisma.buyingProduct.count({ where }),
      ]);
      return { items: products.map(buyProductTarget), total };
    }

    // the other lists are short
    const q = search.toLowerCase();
    const all = (await this.shortList(pageType)).filter(
      (t) => t.label.toLowerCase().includes(q) || t.path.includes(q),
    );
    return { items: all.slice(offset, offset + limit), total: all.length };
  }

  private async shortList(pageType: SeoPageType): Promise<SeoTarget[]> {
    switch (pageType) {
      case "HOME":
        return [HOME_TARGET];
      case "STORIES":
        return [STORIES_TARGET];
      case "SELL_CATEGORY":
        return SELL_SECTIONS.map(sellCategoryTarget);
      case "BUY_HOME":
        return [buyCategoryTarget(BUY_SECTIONS[0])];
      case "BUY_CATEGORY":
        return BUY_SECTIONS.filter((s) => s.category && hasLandingPage(s)).map(
          buyCategoryTarget,
        );
      case "BUY_LISTING":
        return BUY_SECTIONS.map(listingTarget);
      case "BUY_PRICE":
        return BUY_SECTIONS.flatMap((s) =>
          PRICE_RANGES.map((range) => priceTarget(s, range)),
        );
      case "BUY_OS":
        return BUY_SECTIONS.flatMap((s) =>
          (SYSTEMS_OF[s.key] ?? []).map((os) => systemTarget(s, os)),
        );
      case "SELL_BRAND": {
        const links = await this.brandLinks();
        return SELL_SECTIONS.flatMap((s) =>
          links
            .filter((l) => l.category.seoName === s.key)
            .map((l) => sellBrandTarget(s, l.brand)),
        );
      }
      case "BUY_BRAND": {
        const links = await this.brandLinks();
        return BUY_SECTIONS.flatMap((s) => {
          const brands = links
            .filter((l) => !s.category || l.category.seoName === s.category)
            .map((l) => l.brand);
          // a brand is linked once per category
          return [...new Map(brands.map((b) => [b.seoName, b])).values()].map(
            (brand) => buyBrandTarget(s, brand),
          );
        });
      }
      default:
        return [];
    }
  }

  private brandLinks() {
    return prisma.brandCategory.findMany({
      where: { status: "ACTIVE" },
      select: {
        brand: { select: { name: true, seoName: true } },
        category: { select: { seoName: true } },
      },
      orderBy: { brand: { name: "asc" } },
    });
  }
}

export default new AdminSeoService();
