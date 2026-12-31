import {
  AccessLevel,
  AdminModule,
  hasPermission,
  hiddenInventoryPrices,
} from "@repo/validations";

export interface AdminAccessUser {
  userType?: string | null;
  permissions?: string[] | null;
}

type Rule = {
  prefix: string;
  module: AdminModule | "SUPERADMIN";
  level: AccessLevel;
};

/**
 * Page access. The most specific (longest) matching prefix wins.
 * Add / edit pages need MANAGE, list pages need VIEW.
 * Pages not listed here (template demos etc.) are super admin only.
 */
const RULES: Rule[] = [
  { prefix: "/users", module: "SUPERADMIN", level: "MANAGE" },

  { prefix: "/brands", module: "CATALOGUE", level: "VIEW" },
  { prefix: "/categories", module: "CATALOGUE", level: "VIEW" },
  { prefix: "/series", module: "CATALOGUE", level: "VIEW" },

  { prefix: "/selling/products", module: "SELLING_PRODUCTS", level: "VIEW" },
  {
    prefix: "/selling/products/create",
    module: "SELLING_PRODUCTS",
    level: "MANAGE",
  },
  {
    prefix: "/selling/products/edit",
    module: "SELLING_PRODUCTS",
    level: "MANAGE",
  },
  { prefix: "/selling/orders", module: "SELLING_ORDERS", level: "VIEW" },

  { prefix: "/questionaries", module: "QUESTIONNAIRES", level: "VIEW" },

  { prefix: "/buying/products", module: "BUYING_PRODUCTS", level: "VIEW" },
  {
    prefix: "/buying/products/create",
    module: "BUYING_PRODUCTS",
    level: "MANAGE",
  },
  {
    prefix: "/buying/products/edit",
    module: "BUYING_PRODUCTS",
    level: "MANAGE",
  },

  { prefix: "/buying/orders", module: "BUYING_ORDERS", level: "VIEW" },

  { prefix: "/requests/quotes", module: "QUOTE_REQUESTS", level: "VIEW" },

  { prefix: "/inventory", module: "INVENTORY", level: "VIEW" },
  { prefix: "/inventory/add", module: "INVENTORY", level: "MANAGE" },
  { prefix: "/inventory/edit", module: "INVENTORY", level: "MANAGE" },
  {
    prefix: "/inventory/invoices/create",
    module: "INVENTORY",
    level: "MANAGE",
  },
  {
    prefix: "/inventory/settings/create",
    module: "INVENTORY",
    level: "MANAGE",
  },

  { prefix: "/banners", module: "BANNERS", level: "VIEW" },
  { prefix: "/others/video-reviews", module: "BANNERS", level: "VIEW" },

  { prefix: "/blogs", module: "BLOGS", level: "VIEW" },
  { prefix: "/blogs/create", module: "BLOGS", level: "MANAGE" },
  { prefix: "/blogs/edit", module: "BLOGS", level: "MANAGE" },

  { prefix: "/seo", module: "SEO", level: "VIEW" },
];

const matches = (path: string, prefix: string) =>
  path === prefix || path.startsWith(prefix + "/");

/** "/inventory/invoices/123/edit" style edit pages */
const isNestedEditPage = (path: string) => /\/edit(\/|$)/.test(path);

export const canAccessPath = (
  admin: AdminAccessUser | null | undefined,
  path: string,
): boolean => {
  if (!admin) return false;
  if (admin.userType === "SUPERADMIN") return true;
  if (path === "/home" || path === "/") return true;

  // an invoice is the selling price
  if (
    matches(path, "/inventory/invoices") &&
    hiddenInventoryPrices(admin).selling
  )
    return false;

  const rule = RULES.filter((r) => matches(path, r.prefix)).sort(
    (a, b) => b.prefix.length - a.prefix.length,
  )[0];
  if (!rule || rule.module === "SUPERADMIN") return false;

  const level: AccessLevel = isNestedEditPage(path) ? "MANAGE" : rule.level;
  return hasPermission(admin, rule.module, level);
};

export const canManage = (
  admin: AdminAccessUser | null | undefined,
  module: AdminModule,
) => !!admin && hasPermission(admin, module, "MANAGE");
