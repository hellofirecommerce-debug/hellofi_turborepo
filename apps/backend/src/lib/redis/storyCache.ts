// ── Redis cache for the website "Stories" pages ──
// Answers are kept for 1 day. Every key contains the "version" of the blogs
// (newest change + number of rows), so any change (admin panel or a script)
// moves to new keys and the old ones simply expire.
import prisma from "@repo/db";
import RedisService from "../../services/common/redis.service";

const STORY_TTL = 24 * 60 * 60; // 1 day
const VERSION_TTL = 60; // changes made outside the admin panel show in a minute
const VERSION_KEY = "stories:version";

export async function getStoriesVersion(): Promise<string> {
  const cached = await RedisService.get<string>(VERSION_KEY);
  if (cached) return cached;

  const [blogs, categories] = await Promise.all([
    prisma.blog.aggregate({ _count: true, _max: { updatedAt: true } }),
    prisma.blogCategory.aggregate({ _count: true, _max: { updatedAt: true } }),
  ]);
  const version = [blogs, categories]
    .map((r) => `${r._count}-${r._max.updatedAt?.getTime() ?? 0}`)
    .join("-");
  await RedisService.set(VERSION_KEY, version, VERSION_TTL);
  return version;
}

/** answer from Redis, or load it and keep it for a day (if `keep` agrees) */
export async function cachedStories<T>(
  name: string,
  load: () => Promise<T>,
  keep: (value: T) => boolean = (value) => value !== null,
): Promise<T> {
  const key = `stories:${await getStoriesVersion()}:${name}`;
  const cached = await RedisService.get<T>(key);
  if (cached !== null) return cached;

  const fresh = await load();
  if (keep(fresh)) await RedisService.set(key, fresh, STORY_TTL);
  return fresh;
}

/** call after a blog or category is saved or deleted in the admin panel */
export const refreshStories = () => RedisService.del(VERSION_KEY);
