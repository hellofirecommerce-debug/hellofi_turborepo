// ── Redis cache for the SEO text of the website ──
// Works like storyCache.ts: every key contains the "version" of the SEO tables,
// so a save in the admin panel moves to new keys and the old ones expire.
import prisma from "@repo/db";
import RedisService from "../../services/common/redis.service";

const SEO_TTL = 24 * 60 * 60; // 1 day
const VERSION_TTL = 60;
const VERSION_KEY = "seo:version";

export async function getSeoVersion(): Promise<string> {
  const cached = await RedisService.get<string>(VERSION_KEY);
  if (cached) return cached;

  const [templates, pages] = await Promise.all([
    prisma.seoTemplate.aggregate({ _count: true, _max: { updatedAt: true } }),
    prisma.seoPage.aggregate({ _count: true, _max: { updatedAt: true } }),
  ]);
  // raise the number when a text in the code changes (e.g. PAGE_H1), otherwise
  // the old one stays cached for a day
  const version = [
    "t2",
    ...[templates, pages].map(
      (r) => `${r._count}-${r._max.updatedAt?.getTime() ?? 0}`,
    ),
  ].join("-");
  await RedisService.set(VERSION_KEY, version, VERSION_TTL);
  return version;
}

export async function getCachedSeo<T>(path: string): Promise<T | null> {
  return RedisService.get<T>(`seo:${await getSeoVersion()}:${path}`);
}

export async function setCachedSeo(path: string, value: unknown) {
  await RedisService.set(
    `seo:${await getSeoVersion()}:${path}`,
    value,
    SEO_TTL,
  );
}

/** call after an SEO text is saved or reset in the admin panel */
export const refreshSeo = () => RedisService.del(VERSION_KEY);
