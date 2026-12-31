import * as z from "zod";

/**
 * Admin panel sections a staff user can be given access to.
 * VIEW   → can open the pages and see data
 * MANAGE → can also add, edit and delete (includes VIEW)
 * SUPERADMIN always has everything, plus user management.
 */
export const ADMIN_MODULES = [
  { key: "CATALOGUE", label: "Catalogue (Brands, Categories, Series)" },
  { key: "SELLING_PRODUCTS", label: "Selling — Products" },
  { key: "SELLING_ORDERS", label: "Selling — Orders" },
  { key: "QUESTIONNAIRES", label: "Questionaries" },
  { key: "BUYING_PRODUCTS", label: "Buying — Products" },
  { key: "BUYING_ORDERS", label: "Buying — Orders" },
  { key: "QUOTE_REQUESTS", label: "Quote Requests" },
  { key: "INVENTORY", label: "Inventory & Invoices" },
  { key: "BANNERS", label: "Banners & Video Reviews" },
  { key: "BLOGS", label: "Blogs" },
  { key: "SEO", label: "SEO (titles, descriptions, H1)" },
] as const;

export type AdminModule = (typeof ADMIN_MODULES)[number]["key"];
export type AccessLevel = "VIEW" | "MANAGE";
export type AdminPermission = `${AdminModule}:${AccessLevel}`;

const MODULE_KEYS = ADMIN_MODULES.map((m) => m.key) as [
  AdminModule,
  ...AdminModule[],
];

export const ALL_PERMISSIONS: AdminPermission[] = ADMIN_MODULES.flatMap(
  (m) => [`${m.key}:VIEW`, `${m.key}:MANAGE`] as AdminPermission[],
);

/**
 * Inventory prices that can be hidden from a staff user. Stored next to the
 * access levels; without a flag the price is shown.
 */
export const INVENTORY_PRICE_FLAGS = [
  { key: "INVENTORY:HIDE_COST", group: "cost", label: "Buying price" },
  { key: "INVENTORY:HIDE_SELLING", group: "selling", label: "Selling price" },
  { key: "INVENTORY:HIDE_MARGIN", group: "margin", label: "Margin" },
] as const;

export type InventoryPriceFlag = (typeof INVENTORY_PRICE_FLAGS)[number]["key"];

export const isPriceFlag = (permission: string): boolean =>
  INVENTORY_PRICE_FLAGS.some((f) => f.key === permission);

export interface HiddenInventoryPrices {
  cost: boolean;
  selling: boolean;
  margin: boolean;
}

/**
 * Which inventory prices this user may not see. The margin is also hidden when
 * one price is hidden, because the other price + margin would reveal it.
 */
export const hiddenInventoryPrices = (
  user:
    | { userType?: string | null; permissions?: string[] | null }
    | null
    | undefined,
): HiddenInventoryPrices => {
  if (user?.userType === "SUPERADMIN")
    return { cost: false, selling: false, margin: false };
  if (!user) return { cost: true, selling: true, margin: true };
  const perms = user.permissions ?? [];
  const cost = perms.includes("INVENTORY:HIDE_COST");
  const selling = perms.includes("INVENTORY:HIDE_SELLING");
  return {
    cost,
    selling,
    margin: cost || selling || perms.includes("INVENTORY:HIDE_MARGIN"),
  };
};

/** does this staff user have at least `level` access to `module`? */
export const hasPermission = (
  user: { userType?: string | null; permissions?: string[] | null },
  module: AdminModule,
  level: AccessLevel = "VIEW",
): boolean => {
  if (user.userType === "SUPERADMIN") return true;
  if (user.userType !== "ADMIN") return false;
  const perms = user.permissions ?? [];
  if (perms.includes(`${module}:MANAGE`)) return true;
  return level === "VIEW" && perms.includes(`${module}:VIEW`);
};

const permissionSchema = z
  .string()
  .refine((p) => (ALL_PERMISSIONS as string[]).includes(p) || isPriceFlag(p), {
    message: "Unknown permission",
  });

const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "Username must be at least 3 characters")
  .max(30, "Username must be at most 30 characters")
  .regex(
    /^[a-z0-9._-]+$/,
    "Username can have only letters, numbers, dot, dash and underscore",
  );

const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(64, "Password must be at most 64 characters");

const staffBaseSchema = z.object({
  fName: z.string().trim().min(1, "First name is required").max(50),
  lName: z.string().trim().max(50).optional().default(""),
  username: usernameSchema,
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Invalid email address")
    .optional()
    .nullable()
    .or(z.literal("")),
  userType: z.enum(["ADMIN", "SUPERADMIN"]),
  designation: z.string().trim().max(80).optional().nullable(),
  bio: z.string().trim().max(2000).optional().nullable(),
  permissions: z.array(permissionSchema).max(ALL_PERMISSIONS.length + INVENTORY_PRICE_FLAGS.length),
});

export const createStaffSchema = staffBaseSchema.extend({
  password: passwordSchema,
});

export const updateStaffSchema = staffBaseSchema.extend({
  status: z.enum(["ACTIVE", "INACTIVE", "SUSPENDED"]).optional(),
  // leave empty to keep the current password
  password: passwordSchema.optional().nullable().or(z.literal("")),
});

export const STAFF_MODULE_KEYS = MODULE_KEYS;
export type CreateStaffInput = z.infer<typeof createStaffSchema>;
export type UpdateStaffInput = z.infer<typeof updateStaffSchema>;
