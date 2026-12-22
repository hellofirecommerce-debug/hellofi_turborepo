import { randomUUID } from "crypto";
import prisma from "@repo/db";
import {
  handleServiceError,
  throwNotFoundError,
  throwInputError,
} from "../../lib/utils/error";
import { validateOrThrow } from "../../lib/utils/validateOrThrow";
import {
  takeSoldUnitOffWebsite,
  reloadWebsiteStock,
} from "../../lib/utils/websiteStock";
import {
  UploadedFile,
  MAX_ORIGINAL_BILLS,
  uploadOriginalBill,
  deleteOriginalBillQuietly,
} from "../../lib/utils/originalBill";
import {
  createInventoryProductSchema,
  updateInventoryProductSchema,
  markAsSoldSchema,
  CreateInventoryProductInput,
  UpdateInventoryProductInput,
  MarkAsSoldInput,
} from "@repo/validations";

interface InventoryStatus {}

// typed brand name → trimmed value, or null when empty
const resolveManualBrand = (name?: string | null) => name?.trim() || null;

const inventoryInclude = {
  brand: true,
  category: true,
  originalBills: { orderBy: { createdAt: "asc" as const } },
  invoiceItem: {
    select: {
      id: true,
      invoice: {
        select: {
          id: true,
          invoiceNumber: true,
          status: true,
          invoiceDate: true,
        },
      },
    },
  },
  // ── Exchange chain ──
  parentInventory: {
    select: {
      id: true,
      productName: true,
      imeiOrSerial: true,
      orderId: true,
      status: true,
    },
  },
  exchangedItems: {
    select: {
      id: true,
      productName: true,
      imeiOrSerial: true,
      orderId: true,
      status: true,
      exchangeValue: true,
      sourceInvoiceId: true,
    },
  },
  sourceInvoice: {
    select: {
      id: true,
      invoiceNumber: true,
      invoiceDate: true,
      status: true,
    },
  },
};

class AdminInventoryService {
  private generateOrderId(imeiOrSerial: string): string {
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.random().toString(36).substring(2, 4).toUpperCase();
    const imeiSuffix = imeiOrSerial.slice(-5);
    return `HF-${timestamp}-${random}-${imeiSuffix}`;
  }

  // Barcode labels hold the Order ID without dashes (HF341165AT66177), so a
  // scanned code never "contains"-matches the stored HF-341165-AT-66177.
  // Returns the product id(s) for a scanned label, or [] for a normal search.
  private async findIdsByScannedOrderId(search?: string): Promise<string[]> {
    const code = (search ?? "").trim();
    if (!/^HF[a-z0-9]{9,}$/i.test(code)) return [];
    const rows = await prisma.$queryRaw<{ id: string }[]>`
      SELECT "id" FROM "inventory_products"
      WHERE "isActive" = true
        AND UPPER(REPLACE("orderId", '-', '')) = UPPER(${code})`;
    return rows.map((r) => r.id);
  }

  // Product for a scanned / typed code: IMEI or serial, then the Order ID
  // (barcode labels hold it without dashes).
  // The same device can be bought again after it was sold → unsold rows first.
  private async findIdByCode(code: string): Promise<string | null> {
    if (!code) return null;
    const bySerial = await prisma.$queryRaw<{ id: string }[]>`
      SELECT "id" FROM "inventory_products"
      WHERE "isActive" = true
        AND UPPER(TRIM("imeiOrSerial")) = UPPER(${code})
      ORDER BY ("status" = 'SOLD'), "createdAt" DESC
      LIMIT 1`;
    if (bySerial[0]) return bySerial[0].id;

    const compact = code.replace(/[^a-z0-9]/gi, "");
    if (!compact) return null;
    const byOrderId = await prisma.$queryRaw<{ id: string }[]>`
      SELECT "id" FROM "inventory_products"
      WHERE "isActive" = true
        AND UPPER(REPLACE("orderId", '-', '')) = UPPER(${compact})
      LIMIT 1`;
    return byOrderId[0]?.id ?? null;
  }

  // ── Public helper for invoice service ──
  generateExchangeOrderId(imeiOrSerial: string): string {
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.random().toString(36).substring(2, 4).toUpperCase();
    const suffix = imeiOrSerial.slice(-5);
    return `HF-EX-${timestamp}-${random}-${suffix}`;
  }

  private calculateTat(purchaseDate: Date, sellingDate: Date): number {
    const diff = sellingDate.getTime() - purchaseDate.getTime();
    return Math.floor(diff / (1000 * 60 * 60 * 24));
  }

  // uploads every file and returns the rows to insert; on failure the
  // files already uploaded are removed again
  private async uploadBills(inventoryId: string, files: UploadedFile[]) {
    const uploaded: {
      fileKey: string;
      fileName: string;
      mimeType: string;
      size: number;
    }[] = [];

    try {
      for (const file of files) {
        const fileKey = await uploadOriginalBill(inventoryId, file);
        uploaded.push({
          fileKey,
          fileName: file.fileName,
          mimeType: file.mimetype,
          size: file.buffer.length,
        });
      }
      return uploaded;
    } catch (error) {
      await Promise.all(
        uploaded.map((u) => deleteOriginalBillQuietly(u.fileKey)),
      );
      throw error;
    }
  }

  // ── Fetch full exchange chain by rootInventoryId ──
  async getExchangeChain(rootInventoryId: string) {
    try {
      const allMembers = await prisma.inventoryProduct.findMany({
        where: {
          OR: [{ id: rootInventoryId }, { rootInventoryId }],
          isActive: true,
        },
        include: {
          brand: true,
          category: true,
          sourceInvoice: {
            select: { id: true, invoiceNumber: true, invoiceDate: true },
          },
        },
        orderBy: { createdAt: "asc" },
      });

      // ── Build tree in memory ──
      const buildTree = (
        items: typeof allMembers,
        parentId: string | null = null,
      ): any[] => {
        return items
          .filter((item) => item.parentInventoryId === parentId)
          .map((item) => ({
            ...item,
            children: buildTree(items, item.id),
          }));
      };

      return buildTree(allMembers, null);
    } catch (error) {
      handleServiceError(error);
    }
  }

  async getInventoryProducts(filter?: {
    search?: string;
    status?: string;
    inStock?: boolean;
    brandId?: string;
    categoryId?: string;
    dateFrom?: Date;
    dateTo?: Date;
    dateType?: "purchase" | "selling" | "all";
    page?: number;
    pageSize?: number;
    sortBy?: string;
    sortOrder?: string;
  }) {
    try {
      const page = filter?.page ?? 1;
      const pageSize = filter?.pageSize ?? 10;
      const skip = (page - 1) * pageSize;
      const sortBy = filter?.sortBy ?? "createdAt";
      const sortOrder = filter?.sortOrder === "asc" ? "asc" : "desc";

      const buildDateCondition = () => {
        if (!filter?.dateFrom && !filter?.dateTo) return {};
        // whole days in India time, both ends included (same dates the table shows)
        const startOfDay = (d: Date) =>
          new Date(`${new Date(d).toISOString().slice(0, 10)}T00:00:00+05:30`);
        const dateRange = {
          ...(filter.dateFrom && { gte: startOfDay(filter.dateFrom) }),
          ...(filter.dateTo && {
            lt: new Date(startOfDay(filter.dateTo).getTime() + 86_400_000),
          }),
        };
        const dateType = filter.dateType ?? "all";
        if (dateType === "selling") return { sellingDate: dateRange };
        if (dateType === "all") {
          // inside AND: the search above also uses OR and would be overwritten
          return {
            AND: [
              {
                OR: [{ purchaseDate: dateRange }, { sellingDate: dateRange }],
              },
            ],
          };
        }
        return { purchaseDate: dateRange };
      };

      const scannedIds = await this.findIdsByScannedOrderId(filter?.search);
      const searchCondition = filter?.search
        ? {
            OR: [
              { id: { in: scannedIds } },
              {
                imeiOrSerial: {
                  contains: filter.search,
                  mode: "insensitive" as const,
                },
              },
              {
                orderId: {
                  contains: filter.search,
                  mode: "insensitive" as const,
                },
              },
              {
                productName: {
                  contains: filter.search,
                  mode: "insensitive" as const,
                },
              },
              {
                manualBrand: {
                  contains: filter.search,
                  mode: "insensitive" as const,
                },
              },
              {
                customerName: {
                  contains: filter.search,
                  mode: "insensitive" as const,
                },
              },
              {
                customerPhone: {
                  contains: filter.search,
                  mode: "insensitive" as const,
                },
              },
              {
                customerEmail: {
                  contains: filter.search,
                  mode: "insensitive" as const,
                },
              },
              {
                sellingCustomerName: {
                  contains: filter.search,
                  mode: "insensitive" as const,
                },
              },
              {
                sellingCustomerPhone: {
                  contains: filter.search,
                  mode: "insensitive" as const,
                },
              },
              {
                sellingCustomerEmail: {
                  contains: filter.search,
                  mode: "insensitive" as const,
                },
              },
            ],
          }
        : {};

      // only active products are shown
      const where = {
        isActive: true,
        ...searchCondition,
        ...(filter?.inStock && { status: { not: "SOLD" as const } }),
        ...(filter?.status && { status: filter.status as any }),
        ...(filter?.brandId && { brandId: filter.brandId }),
        ...(filter?.categoryId && { categoryId: filter.categoryId }),
        ...buildDateCondition(),
      };

      const [items, total] = await Promise.all([
        prisma.inventoryProduct.findMany({
          where,
          include: inventoryInclude,
          orderBy: [{ [sortBy]: sortOrder }, { id: "asc" }] as any,
          skip,
          take: pageSize,
        }),
        prisma.inventoryProduct.count({ where }),
      ]);

      return {
        items,
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize),
      };
    } catch (error) {
      handleServiceError(error);
    }
  }

  async markAsSoldFromInvoice(
    tx: any,
    inventoryProductId: string,
    saleData: {
      sellingDate: Date;
      sellingPrice: number;
      sellingCustomerName: string;
      sellingCustomerPhone: string;
      sellingCustomerEmail: string;
      sellingCustomerAddress: string;
      paymentMode?: string | null;
      splitPaymentDetails?: string | null;
      invoiceNumber: string;
      costPrice: number;
      otherCharges: number;
    },
  ) {
    const product = await tx.inventoryProduct.findUnique({
      where: { id: inventoryProductId },
    });
    if (!product) return;

    if (product.status !== "SOLD")
      await takeSoldUnitOffWebsite(tx, inventoryProductId);

    const tat = this.calculateTat(product.purchaseDate, saleData.sellingDate);
    const grossProfit =
      saleData.sellingPrice - saleData.costPrice - saleData.otherCharges;

    return tx.inventoryProduct.update({
      where: { id: inventoryProductId },
      data: {
        status: "SOLD",
        sellingDate: saleData.sellingDate,
        sellingPrice: saleData.sellingPrice,
        sellingCustomerName: saleData.sellingCustomerName,
        sellingCustomerPhone: saleData.sellingCustomerPhone,
        sellingCustomerEmail: saleData.sellingCustomerEmail,
        sellingCustomerAddress: saleData.sellingCustomerAddress,
        paymentMode: saleData.paymentMode as any,
        splitPaymentDetails: saleData.splitPaymentDetails ?? null,
        invoice: saleData.invoiceNumber,
        tat,
        grossProfit,
      },
    });
  }

  async updateInventoryFromInvoice(
    tx: any,
    inventoryProductId: string,
    data: {
      sellingDate: Date;
      sellingPrice: number;
      sellingCustomerName: string;
      sellingCustomerPhone: string;
      sellingCustomerEmail: string;
      sellingCustomerAddress: string;
      paymentMode?: string | null;
      splitPaymentDetails?: string | null;
      invoiceNumber: string;
      costPrice: number;
      otherCharges: number;
      imeiOrSerial?: string;
      purchaseDate: Date;
    },
  ) {
    const product = await tx.inventoryProduct.findUnique({
      where: { id: inventoryProductId },
    });
    if (!product) return;

    if (product.status !== "SOLD")
      await takeSoldUnitOffWebsite(tx, inventoryProductId);

    const tat = this.calculateTat(data.purchaseDate, data.sellingDate);
    const grossProfit = data.sellingPrice - data.costPrice - data.otherCharges;

    return tx.inventoryProduct.update({
      where: { id: inventoryProductId },
      data: {
        status: "SOLD",
        sellingDate: data.sellingDate,
        sellingPrice: data.sellingPrice,
        sellingCustomerName: data.sellingCustomerName,
        sellingCustomerPhone: data.sellingCustomerPhone,
        sellingCustomerEmail: data.sellingCustomerEmail,
        sellingCustomerAddress: data.sellingCustomerAddress,
        paymentMode: data.paymentMode as any,
        splitPaymentDetails: data.splitPaymentDetails ?? null,
        invoice: data.invoiceNumber,
        imeiOrSerial: data.imeiOrSerial || product.imeiOrSerial,
        tat,
        grossProfit,
      },
    });
  }

  async updateExchangeInventoryFromInvoice(
    tx: any,
    inventoryProductId: string,
    data: {
      productName: string;
      imeiOrSerial?: string;
      ram?: string | null;
      storage?: string | null;
      brandId?: string;
      categoryId?: string;
      exchangeValue?: number;
      customerName: string;
      customerEmail: string;
      customerPhone: string;
      customerAddress: string;
      purchaseDate: Date;
    },
  ) {
    const product = await tx.inventoryProduct.findUnique({
      where: { id: inventoryProductId },
    });
    if (!product) return;

    return tx.inventoryProduct.update({
      where: { id: inventoryProductId },
      data: {
        productName: data.productName,
        imeiOrSerial: data.imeiOrSerial || product.imeiOrSerial,
        ram: data.ram ?? product.ram,
        storage: data.storage ?? product.storage,
        brandId: data.brandId || product.brandId,
        categoryId: data.categoryId || product.categoryId,
        exchangeValue: data.exchangeValue ?? product.exchangeValue,
        customerName: data.customerName,
        customerEmail: data.customerEmail,
        customerPhone: data.customerPhone,
        customerAddress: data.customerAddress,
        purchaseDate: data.purchaseDate,
      },
    });
  }

  async getInventoryProductById(id: string) {
    try {
      const product = await prisma.inventoryProduct.findUnique({
        where: { id },
        include: inventoryInclude,
      });
      if (!product) return throwNotFoundError("Inventory product not found");
      return product;
    } catch (error) {
      handleServiceError(error);
    }
  }

  async getInventoryProductByOrderId(orderId: string) {
    try {
      return await prisma.inventoryProduct.findFirst({
        where: { orderId },
        include: inventoryInclude,
      });
    } catch (error) {
      handleServiceError(error);
    }
  }

  async getInventoryProductByImei(imeiOrSerial: string) {
    try {
      return await prisma.inventoryProduct.findMany({
        where: { imeiOrSerial, isActive: true },
        include: inventoryInclude,
      });
    } catch (error) {
      handleServiceError(error);
    }
  }

  // `imeiOrSerial` also accepts the inventory Order ID (HF-…) printed on the barcode label
  async getInventoryProductForInvoice(rawCode: string) {
    try {
      const imeiOrSerial = (rawCode ?? "").trim();

      const id = await this.findIdByCode(imeiOrSerial);

      const product = id && await prisma.inventoryProduct.findUnique({
        where: { id },
        include: {
          brand: true,
          category: true,
          invoiceItem: {
            select: {
              invoice: { select: { invoiceNumber: true, status: true } },
            },
          },
        },
      });

      if (!product) {
        return {
          id: "",
          productName: "",
          imeiOrSerial,
          orderId: "",
          ram: null,
          storage: null,
          costPrice: 0,
          otherCharges: 0,
          brandId: "",
          categoryId: "",
          brand: null,
          category: null,
          status: "NOT_FOUND",
          isEligible: false,
          ineligibleReason: `No product found with Inventory ID / IMEI / Serial "${imeiOrSerial}"`,
        };
      }

      if (!product.isActive) {
        return {
          ...product,
          isEligible: false,
          ineligibleReason: "This product is inactive",
        };
      }

      if (product.status === "SOLD") {
        return {
          ...product,
          isEligible: false,
          ineligibleReason: `"${product.productName}" is already sold`,
        };
      }

      if (product.invoiceItem) {
        const inv = product.invoiceItem.invoice;
        return {
          ...product,
          isEligible: false,
          ineligibleReason: `"${product.productName}" is already linked to invoice ${inv.invoiceNumber}`,
        };
      }

      return { ...product, isEligible: true, ineligibleReason: null };
    } catch (error) {
      handleServiceError(error);
    }
  }

  async searchProductNames(
    query: string,
    categoryId?: string,
    brandId?: string,
    page = 1,
  ) {
    const pageSize = 10;
    const safePage = Math.max(1, page ?? 1);
    const skip = (safePage - 1) * pageSize;

    const where: any = {
      productName: { contains: query, mode: "insensitive" },
      status: "ACTIVE",
    };
    if (categoryId) where.categoryId = categoryId;
    if (brandId) where.brandId = brandId;

    const [results, total] = await Promise.all([
      prisma.sellingProduct.findMany({
        where,
        select: { productName: true },
        distinct: ["productName"],
        take: pageSize,
        skip,
      }),
      prisma.sellingProduct.count({ where }),
    ]);

    return {
      names: results.map((r) => r.productName),
      hasMore: skip + pageSize < total,
    };
  }

  async getAvailableForInvoice(filter?: {
    search?: string;
    brandId?: string;
    categoryId?: string;
    page?: number;
    pageSize?: number;
  }) {
    try {
      const page = filter?.page ?? 1;
      const pageSize = filter?.pageSize ?? 20;
      const skip = (page - 1) * pageSize;

      const scannedIds = await this.findIdsByScannedOrderId(filter?.search);
      const searchCondition = filter?.search
        ? {
            OR: [
              { id: { in: scannedIds } },
              {
                productName: {
                  contains: filter.search,
                  mode: "insensitive" as const,
                },
              },
              {
                imeiOrSerial: {
                  contains: filter.search,
                  mode: "insensitive" as const,
                },
              },
              {
                orderId: {
                  contains: filter.search,
                  mode: "insensitive" as const,
                },
              },
            ],
          }
        : {};

      const where = {
        isActive: true,
        status: { in: ["NOT_LISTED", "OUT_FOR_LISTING", "LISTED"] as any },
        invoiceItem: null,
        ...searchCondition,
        ...(filter?.brandId && { brandId: filter.brandId }),
        ...(filter?.categoryId && { categoryId: filter.categoryId }),
      };

      const matches = await prisma.inventoryProduct.findMany({
        where,
        select: { id: true, imeiOrSerial: true },
        orderBy: { createdAt: "desc" },
      });

      // IMEI / serial matches come before product name matches:
      // exact, starts with, ends with, contains, then the rest (newest first)
      const query = (filter?.search ?? "").trim().toUpperCase();
      const rank = (imeiOrSerial: string) => {
        const serial = imeiOrSerial.trim().toUpperCase();
        if (serial === query) return 0;
        if (serial.startsWith(query)) return 1;
        if (serial.endsWith(query)) return 2;
        return serial.includes(query) ? 3 : 4;
      };
      if (query) {
        matches.sort((a, b) => rank(a.imeiOrSerial) - rank(b.imeiOrSerial));
      }

      const pageIds = matches.slice(skip, skip + pageSize).map((m) => m.id);
      const rows = await prisma.inventoryProduct.findMany({
        where: { id: { in: pageIds } },
        include: { brand: true, category: true },
      });
      const items = rows.sort(
        (a, b) => pageIds.indexOf(a.id) - pageIds.indexOf(b.id),
      );
      const total = matches.length;

      return {
        items,
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize),
      };
    } catch (error) {
      handleServiceError(error);
    }
  }

  async createInventoryProduct(
    input: CreateInventoryProductInput,
    originalBills: UploadedFile[] = [],
  ) {
    let uploaded: Awaited<ReturnType<typeof this.uploadBills>> = [];

    try {
      const validated = validateOrThrow(createInventoryProductSchema, input);
      const { brandId, categoryId, manualBrand, ...rest } = validated;

      if (originalBills.length > MAX_ORIGINAL_BILLS) {
        return throwInputError(
          `You can upload at most ${MAX_ORIGINAL_BILLS} original bills`,
        );
      }

      const existing = await prisma.inventoryProduct.findFirst({
        where: { imeiOrSerial: validated.imeiOrSerial, isActive: true },
      });

      if (existing) {
        if (existing.status !== "SOLD") {
          return throwInputError(
            `Product with IMEI/Serial "${validated.imeiOrSerial}" already exists and is ${existing.status === "LISTED" ? "currently listed" : "not sold yet"}. Cannot add a duplicate.`,
          );
        }
      }

      const orderId = this.generateOrderId(validated.imeiOrSerial);

      // id is created up front so the S3 keys can contain it
      const id = randomUUID();

      // upload the original files first (no compression); only keys are stored
      uploaded = await this.uploadBills(id, originalBills);

      return await prisma.inventoryProduct.create({
        data: {
          id,
          ...rest,
          orderId,
          purchaseDate: new Date(validated.purchaseDate),
          costPrice: validated.costPrice,
          otherCharges: validated.otherCharges ?? 0,
          warrantyPurchaseDate: validated.warrantyPurchaseDate
            ? new Date(validated.warrantyPurchaseDate)
            : null,
          // relations are connected, not set as raw ids
          category: { connect: { id: categoryId } },
          ...(brandId && { brand: { connect: { id: brandId } } }),
          // typed brand only when no Brand row was picked
          manualBrand: brandId ? null : resolveManualBrand(manualBrand),
          // bills were uploaded, so the product has its original bill
          ...(uploaded.length > 0 && {
            hasOriginalBill: true,
            originalBills: { create: uploaded },
          }),
        },
        include: inventoryInclude,
      });
    } catch (error) {
      // DB failed after the upload -> do not leave orphan files in S3
      await Promise.all(
        uploaded.map((u) => deleteOriginalBillQuietly(u.fileKey)),
      );
      handleServiceError(error);
    }
  }

  async updateInventoryProduct(
    input: UpdateInventoryProductInput,
    newBills: UploadedFile[] = [],
    removeBillIds: string[] = [],
  ) {
    let uploaded: Awaited<ReturnType<typeof this.uploadBills>> = [];

    try {
      const validated = validateOrThrow(updateInventoryProductSchema, input);
      const { id, brandId, categoryId, manualBrand, ...updateData } = validated;

      const product = await prisma.inventoryProduct.findUnique({
        where: { id },
        include: { originalBills: true },
      });
      if (!product) return throwNotFoundError("Inventory product not found");

      const costPriceChanged =
        updateData.costPrice !== undefined &&
        Number(updateData.costPrice) !== Number(product.costPrice);

      const otherChargesChanged =
        updateData.otherCharges !== undefined &&
        Number(updateData.otherCharges) !== Number(product.otherCharges);

      let extraUpdate = {};

      if (
        product.status === "SOLD" &&
        product.sellingPrice &&
        (costPriceChanged || otherChargesChanged)
      ) {
        const grossProfit =
          Number(product.sellingPrice) -
          Number(updateData.costPrice ?? product.costPrice) -
          Number(updateData.otherCharges ?? product.otherCharges) -
          Number(product.sellingOtherCharges ?? 0);

        extraUpdate = { grossProfit };
      }

      // ── original bills: only ids that really belong to this product ──
      const toRemove = product.originalBills.filter((b) =>
        removeBillIds.includes(b.id),
      );
      const remaining = product.originalBills.length - toRemove.length;

      if (remaining + newBills.length > MAX_ORIGINAL_BILLS) {
        return throwInputError(
          `You can keep at most ${MAX_ORIGINAL_BILLS} original bills per product`,
        );
      }

      uploaded = await this.uploadBills(id, newBills);

      // only send the nested write when there is something to change
      const billsOp = {
        ...(toRemove.length > 0 && {
          deleteMany: { id: { in: toRemove.map((b) => b.id) } },
        }),
        ...(uploaded.length > 0 && { create: uploaded }),
      };
      const hasBillsOp = Object.keys(billsOp).length > 0;

      const updated = await prisma.inventoryProduct.update({
        where: { id },
        data: {
          ...updateData,
          purchaseDate: new Date(updateData.purchaseDate),
          warrantyPurchaseDate: updateData.warrantyPurchaseDate
            ? new Date(updateData.warrantyPurchaseDate)
            : null,
          // relations are connected, not set as raw ids
          category: { connect: { id: categoryId } },
          ...(brandId !== undefined && {
            brand: brandId
              ? { connect: { id: brandId } }
              : { disconnect: true },
          }),
          // picking a Brand clears the typed name; otherwise keep what was typed
          ...(brandId
            ? { manualBrand: null }
            : manualBrand !== undefined && { manualBrand: resolveManualBrand(manualBrand) }),
          ...(uploaded.length > 0 && { hasOriginalBill: true }),
          ...(hasBillsOp && { originalBills: billsOp }),
          ...extraUpdate,
        },
        include: inventoryInclude,
      });

      // removed files are deleted from S3 only after the DB update succeeded
      await Promise.all(
        toRemove.map((b) => deleteOriginalBillQuietly(b.fileKey)),
      );

      return updated;
    } catch (error) {
      // DB failed after new uploads -> remove the new files
      await Promise.all(
        uploaded.map((u) => deleteOriginalBillQuietly(u.fileKey)),
      );
      handleServiceError(error);
    }
  }

  async markAsSold(input: MarkAsSoldInput) {
    try {
      const validated = validateOrThrow(markAsSoldSchema, input);
      const { id, ...saleData } = validated;

      const product = await prisma.inventoryProduct.findUnique({
        where: { id },
        include: {
          invoiceItem: {
            include: { invoice: { select: { invoiceNumber: true } } },
          },
        },
      });
      if (!product) return throwNotFoundError("Inventory product not found");

      if (product.invoiceItem) {
        throwInputError(
          `This product is linked to invoice ${product.invoiceItem.invoice.invoiceNumber}. Use the invoice flow instead.`,
        );
        return;
      }

      const sellingDate = new Date(saleData.sellingDate);
      const tat = this.calculateTat(product.purchaseDate, sellingDate);
      const grossProfit =
        saleData.sellingPrice -
        Number(product.costPrice) -
        Number(product.otherCharges) -
        (saleData.sellingOtherCharges ?? 0);

      const sold = await prisma.$transaction(async (tx) => {
        if (product.status !== "SOLD") await takeSoldUnitOffWebsite(tx, id);
        return tx.inventoryProduct.update({
          where: { id },
          data: {
            ...saleData,
            sellingDate,
            status: "SOLD",
            tat,
            grossProfit,
            sellingOtherCharges: saleData.sellingOtherCharges ?? 0,
          },
          include: inventoryInclude,
        });
      });
      await reloadWebsiteStock([id]);
      return sold;
    } catch (error) {
      handleServiceError(error);
    }
  }

  async deleteInventoryProduct(id: string) {
    try {
      const product = await prisma.inventoryProduct.findUnique({
        where: { id },
        include: {
          invoiceItem: {
            include: {
              invoice: { select: { invoiceNumber: true, status: true } },
            },
          },
        },
      });
      if (!product) return throwNotFoundError("Inventory product not found");

      if (product.invoiceItem) {
        const inv = product.invoiceItem.invoice;
        if (inv.status !== "CANCELLED") {
          throwInputError(
            `Cannot delete — linked to invoice ${inv.invoiceNumber}. Cancel the invoice first.`,
          );
          return;
        }
      }

      // soft delete: the original bills stay in S3 so the record is complete
      await prisma.inventoryProduct.update({
        where: { id },
        data: { isActive: false },
      });

      return { message: "Inventory product deleted successfully", id };
    } catch (error) {
      handleServiceError(error);
    }
  }

  // ── Bulk soft delete ──
  async deleteInventoryProducts(ids: string[]) {
    try {
      const uniqueIds = Array.from(new Set(ids));

      if (uniqueIds.length === 0) {
        return throwInputError("Select at least one product");
      }
      if (uniqueIds.length > 200) {
        return throwInputError("You can delete at most 200 products at once");
      }

      const products = await prisma.inventoryProduct.findMany({
        where: { id: { in: uniqueIds } },
        select: {
          id: true,
          orderId: true,
          isActive: true,
          invoiceItem: {
            select: {
              invoice: { select: { invoiceNumber: true, status: true } },
            },
          },
        },
      });

      const skipped: { id: string; orderId: string | null; reason: string }[] =
        [];
      const deletable: string[] = [];

      const foundIds = new Set(products.map((p) => p.id));
      for (const id of uniqueIds) {
        if (!foundIds.has(id)) {
          skipped.push({ id, orderId: null, reason: "Product not found" });
        }
      }

      for (const p of products) {
        if (!p.isActive) {
          skipped.push({
            id: p.id,
            orderId: p.orderId,
            reason: "Already deleted",
          });
          continue;
        }

        const inv = p.invoiceItem?.invoice;
        if (inv && inv.status !== "CANCELLED") {
          skipped.push({
            id: p.id,
            orderId: p.orderId,
            reason: `Linked to invoice ${inv.invoiceNumber}. Cancel the invoice first.`,
          });
          continue;
        }

        deletable.push(p.id);
      }

      if (deletable.length > 0) {
        // soft delete: original bills stay in S3 so records stay complete
        await prisma.inventoryProduct.updateMany({
          where: { id: { in: deletable } },
          data: { isActive: false },
        });
      }

      return {
        deletedCount: deletable.length,
        skippedCount: skipped.length,
        skipped,
        message:
          skipped.length === 0
            ? `${deletable.length} product(s) deleted successfully`
            : `${deletable.length} deleted, ${skipped.length} skipped`,
      };
    } catch (error) {
      handleServiceError(error);
    }
  }
}

export default new AdminInventoryService();
