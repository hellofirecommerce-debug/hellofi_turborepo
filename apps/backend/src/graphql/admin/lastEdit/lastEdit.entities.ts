import type { AdminModule } from "@repo/validations";
import prisma from "@repo/db";

/** every kind of record with a "Last Updated" and the section it belongs to */
export const ENTITY_MODULE = {
  INVENTORY: "INVENTORY",
  INVOICE: "INVENTORY",
  INVOICE_SETTINGS: "INVENTORY",
  SELLING_PRODUCT: "SELLING_PRODUCTS",
  SELLING_ORDER: "SELLING_ORDERS",
  BUYING_PRODUCT: "BUYING_PRODUCTS",
  BUYING_ORDER: "BUYING_ORDERS",
  QUOTE_REQUEST: "QUOTE_REQUESTS",
  BRAND: "CATALOGUE",
  CATEGORY: "CATALOGUE",
  SERIES: "CATALOGUE",
  BANNER: "BANNERS",
  VIDEO_REVIEW: "BANNERS",
  BLOG: "BLOGS",
  BLOG_CATEGORY: "BLOGS",
  SEO_TEMPLATE: "SEO",
  SEO_PAGE: "SEO",
  ASSESSMENT: "QUESTIONNAIRES",
  ASSESSMENT_STEP: "QUESTIONNAIRES",
  CONDITION: "QUESTIONNAIRES",
  OPTION: "QUESTIONNAIRES",
  PRICING_RULE: "QUESTIONNAIRES",
  OPTION_SCORE: "QUESTIONNAIRES",
  STAFF: "SUPERADMIN_ONLY",
} as const satisfies Record<string, AdminModule | "SUPERADMIN_ONLY">;

export type Entity = keyof typeof ENTITY_MODULE;
type Ids = (string | null | undefined)[];

interface Rule {
  entity: Entity;
  /** ids of the changed records, read after the change was saved */
  ids?: (args: any, result: any) => Ids | Promise<Ids>;
  /** same, but read BEFORE the change (e.g. the record is deleted by it) */
  before?: (args: any) => Ids | Promise<Ids>;
  /** the record is gone → its row is removed too */
  removes?: boolean;
}

const created = (entity: Entity): Rule => ({
  entity,
  ids: (_args, result) => [result?.id],
});
const updated = created;
const removed = (entity: Entity): Rule => ({
  entity,
  ids: (args) => [args.id],
  removes: true,
});

const variantProduct = async (args: { variantId: string }): Promise<Ids> => [
  (
    await prisma.buyingVariant.findUnique({
      where: { id: args.variantId },
      select: { productId: true },
    })
  )?.productId,
];

const orderOfItem = async (args: {
  input: { itemId: string };
}): Promise<Ids> => [
  (
    await prisma.buyingOrderItem.findUnique({
      where: { id: args.input.itemId },
      select: { orderId: true },
    })
  )?.orderId,
];

/** products sold by an invoice + exchange products created from it */
const invoiceProducts = async (invoiceId?: string): Promise<Ids> => {
  if (!invoiceId) return [];
  const [items, exchange] = await Promise.all([
    prisma.invoiceItem.findMany({
      where: { invoiceId, inventoryProductId: { not: null } },
      select: { inventoryProductId: true },
    }),
    prisma.inventoryProduct.findMany({
      where: { sourceInvoiceId: invoiceId },
      select: { id: true },
    }),
  ]);
  return [
    ...items.map((i) => i.inventoryProductId),
    ...exchange.map((p) => p.id),
  ];
};

/**
 * Admin mutation → which records it changed.
 * A new admin mutation must be added here (or to UNTRACKED), otherwise the
 * backend logs a warning when it starts.
 */
export const EDIT_RULES: Record<string, Rule[]> = {
  // ── Inventory & invoices ──
  createInventoryProduct: [created("INVENTORY")],
  updateInventoryProduct: [updated("INVENTORY")],
  markInventoryProductAsSold: [updated("INVENTORY")],
  deleteInventoryProduct: [removed("INVENTORY")],
  deleteInventoryProducts: [
    { entity: "INVENTORY", ids: (args) => args.ids, removes: true },
  ],
  createInvoice: [
    created("INVOICE"),
    { entity: "INVENTORY", ids: (_a, r) => invoiceProducts(r?.id) },
  ],
  updateInvoice: [
    updated("INVOICE"),
    { entity: "INVENTORY", ids: (_a, r) => invoiceProducts(r?.id) },
  ],
  finalizeInvoice: [updated("INVOICE")],
  cancelInvoice: [
    updated("INVOICE"),
    { entity: "INVENTORY", ids: (_a, r) => invoiceProducts(r?.id) },
  ],
  createInvoiceSettings: [created("INVOICE_SETTINGS")],
  updateInvoiceSettings: [updated("INVOICE_SETTINGS")],
  setDefaultInvoiceSettings: [updated("INVOICE_SETTINGS")],
  deleteInvoiceSettings: [removed("INVOICE_SETTINGS")],

  // ── Selling ──
  createSellingProduct: [created("SELLING_PRODUCT")],
  updateSellingProduct: [updated("SELLING_PRODUCT")],
  deleteSellingProduct: [removed("SELLING_PRODUCT")],
  adminUpdateOrderTimelineStatus: [
    {
      entity: "SELLING_ORDER",
      ids: async (args) => [
        (
          await prisma.sellingOrder.findUnique({
            where: { orderNo: args.orderNo },
            select: { id: true },
          })
        )?.id,
      ],
    },
  ],

  // ── Buying (a variant or image counts as an edit of its product) ──
  createBuyingProduct: [created("BUYING_PRODUCT")],
  updateBuyingProduct: [updated("BUYING_PRODUCT")],
  deleteBuyingProduct: [removed("BUYING_PRODUCT")],
  addVariantToProduct: [
    { entity: "BUYING_PRODUCT", ids: (args) => [args.productId] },
  ],
  updateBuyingVariant: [{ entity: "BUYING_PRODUCT", before: variantProduct }],
  deleteVariant: [{ entity: "BUYING_PRODUCT", before: variantProduct }],
  addVariantImages: [
    { entity: "BUYING_PRODUCT", ids: (args) => [args.productId] },
  ],
  deleteVariantImage: [
    {
      entity: "BUYING_PRODUCT",
      before: async (args) => [
        (
          await prisma.buyingProductImage.findUnique({
            where: { id: args.imageId },
            select: { variant: { select: { productId: true } } },
          })
        )?.variant?.productId,
      ],
    },
  ],
  adminUpdateBuyingItemStatus: [
    { entity: "BUYING_ORDER", before: orderOfItem },
  ],
  adminUpdateBuyingItemRefund: [
    { entity: "BUYING_ORDER", before: orderOfItem },
  ],
  adminUploadBuyingOrderInvoice: [
    { entity: "BUYING_ORDER", ids: (args) => [args.orderId] },
  ],

  // ── Quote requests ──
  adminUpdateQuoteRequestStatus: [
    { entity: "QUOTE_REQUEST", ids: (args) => [args.id] },
  ],
  adminSendQuoteReply: [{ entity: "QUOTE_REQUEST", ids: (args) => [args.id] }],

  // ── Catalogue ──
  createBrand: [created("BRAND")],
  updateBrand: [updated("BRAND")],
  updateBrandImage: [updated("BRAND")],
  deleteBrand: [removed("BRAND")],
  addBrandToCategory: [
    { entity: "BRAND", ids: (args) => [args.input.brandId] },
  ],
  updateBrandCategory: [
    {
      entity: "BRAND",
      before: async (args) => [
        (
          await prisma.brandCategory.findUnique({
            where: { id: args.id },
            select: { brandId: true },
          })
        )?.brandId,
      ],
    },
  ],
  removeBrandFromCategory: [{ entity: "BRAND", ids: (args) => [args.brandId] }],
  createCategory: [created("CATEGORY")],
  updateCategory: [updated("CATEGORY")],
  deleteCategory: [removed("CATEGORY")],
  createSeries: [created("SERIES")],
  updateSeries: [updated("SERIES")],
  deleteSeries: [removed("SERIES")],

  // ── Banners & video reviews ──
  createBanner: [created("BANNER")],
  updateBanner: [updated("BANNER")],
  deleteBanner: [removed("BANNER")],
  createVideoReview: [created("VIDEO_REVIEW")],
  updateVideoReview: [updated("VIDEO_REVIEW")],
  deleteVideoReview: [removed("VIDEO_REVIEW")],

  // ── Blogs ──
  createBlog: [created("BLOG")],
  updateBlog: [updated("BLOG")],
  deleteBlog: [removed("BLOG")],
  createBlogCategory: [created("BLOG_CATEGORY")],
  updateBlogCategory: [updated("BLOG_CATEGORY")],
  deleteBlogCategory: [removed("BLOG_CATEGORY")],

  // ── SEO ──
  saveSeoTemplate: [
    { entity: "SEO_TEMPLATE", ids: (args) => [args.input.pageType] },
  ],
  resetSeoTemplate: [
    { entity: "SEO_TEMPLATE", ids: (args) => [args.pageType] },
  ],
  saveSeoPage: [{ entity: "SEO_PAGE", ids: (_a, r) => [r?.path] }],
  resetSeoPage: [
    { entity: "SEO_PAGE", ids: (args) => [args.path], removes: true },
  ],

  // ── Questionaries ──
  createAssessment: [created("ASSESSMENT")],
  updateAssessment: [updated("ASSESSMENT")],
  deleteAssessment: [removed("ASSESSMENT")],
  createAssessmentStep: [created("ASSESSMENT_STEP")],
  updateAssessmentStep: [updated("ASSESSMENT_STEP")],
  deleteAssessmentStep: [removed("ASSESSMENT_STEP")],
  createCondition: [created("CONDITION")],
  updateCondition: [updated("CONDITION")],
  deleteCondition: [removed("CONDITION")],
  createOption: [created("OPTION")],
  updateOption: [updated("OPTION")],
  deleteOption: [removed("OPTION")],
  createConditionRule: [created("PRICING_RULE")],
  updateConditionRule: [updated("PRICING_RULE")],
  deleteConditionRule: [removed("PRICING_RULE")],
  createBrandScore: [created("OPTION_SCORE")],
  updateBrandScore: [updated("OPTION_SCORE")],
  deleteBrandScore: [removed("OPTION_SCORE")],
  createSeriesScore: [created("OPTION_SCORE")],
  updateSeriesScore: [updated("OPTION_SCORE")],
  deleteSeriesScore: [removed("OPTION_SCORE")],
  createProductScore: [created("OPTION_SCORE")],
  updateProductScore: [updated("OPTION_SCORE")],
  deleteProductScore: [removed("OPTION_SCORE")],

  // ── Staff users ──
  createStaffUser: [created("STAFF")],
  updateStaffUser: [updated("STAFF")],
  deleteStaffUser: [removed("STAFF")],
};

/** mutations that change no record by themselves */
export const UNTRACKED = new Set(["uploadBlogImage"]);
