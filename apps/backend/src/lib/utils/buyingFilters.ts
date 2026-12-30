import prisma from "@repo/db";

// Extra product-list filters that are not a plain column match:
// device system, "at least" sizes and rear camera.

const DESKTOP_CATEGORIES = ["laptop", "mac"];
const NOT_A_DEVICE = [...DESKTOP_CATEGORIES, "other-accessories"];

const APPLE = { equals: "Apple", mode: "insensitive" as const };
const isApple = { OR: [{ brand: { name: APPLE } }, { manualBrand: APPLE }] };
// a plain NOT would also drop products whose manualBrand is empty (NULL)
const isNotApple = {
  AND: [
    { NOT: { brand: { name: APPLE } } },
    { OR: [{ manualBrand: null }, { NOT: { manualBrand: APPLE } }] },
  ],
};
const osNotSaved = { variants: { none: { os: { not: null } } } };

/**
 * The variant `os` column only knows WINDOWS and MACOS and is often empty, so
 * the brand decides: Apple phone = iOS, other phone = Android. A laptop uses
 * its saved os first.
 */
const SYSTEM_WHERE: Record<string, object> = {
  ios: { category: { seoName: { notIn: NOT_A_DEVICE } }, ...isApple },
  android: { category: { seoName: { notIn: NOT_A_DEVICE } }, ...isNotApple },
  macos: {
    category: { seoName: { in: DESKTOP_CATEGORIES } },
    OR: [
      { variants: { some: { os: "MACOS" } } },
      { AND: [isApple, osNotSaved] },
    ],
  },
  windows: {
    category: { seoName: { in: DESKTOP_CATEGORIES } },
    OR: [
      { variants: { some: { os: "WINDOWS" } } },
      { AND: [isNotApple, osNotSaved] },
    ],
  },
};

export const systemsWhere = (systems: string[]) => ({
  OR: systems
    .map((s) => SYSTEM_WHERE[s.toLowerCase()])
    .filter((where): where is object => !!where),
});

/** "5000 mAh" → 5000, " 8GB" → 8 */
const firstNumber = (text: string) =>
  Number(text.replace(/,/g, "").match(/\d+(\.\d+)?/)?.[0] ?? 0);

/** saved battery / RAM texts that are at least `min` */
export async function valuesFrom(
  column: "batteryCapacity" | "ram",
  min: number,
): Promise<string[]> {
  const rows = await prisma.buyingVariant.findMany({
    where: { [column]: { not: null } },
    distinct: [column],
    select: { batteryCapacity: true, ram: true },
  });
  return rows
    .map((r) => r[column])
    .filter((v): v is string => !!v && firstNumber(v) >= min);
}

/**
 * Products whose rear camera has at least `minMp`. Read from the
 * specifications ("Rear Camera: 50 MP, 8MP"); "Rare" is how staff often type it.
 */
export async function productIdsWithCamera(minMp: number): Promise<string[]> {
  const specs = await prisma.buyingSpecification.findMany({
    where: {
      key: { contains: "camera", mode: "insensitive" },
      NOT: [
        { key: { contains: "front", mode: "insensitive" } },
        { key: { contains: "selfie", mode: "insensitive" } },
      ],
    },
    select: { productId: true, value: true },
  });
  const ids = specs
    .filter((s) =>
      [...s.value.matchAll(/(\d+(?:\.\d+)?)\s*mp/gi)].some(
        (m) => Number(m[1]) >= minMp,
      ),
    )
    .map((s) => s.productId);
  return [...new Set(ids)];
}
