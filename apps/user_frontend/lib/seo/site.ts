/**
 * Address of this website, from NEXT_PUBLIC_APP_URL:
 *   test site → https://test.hellofi.in
 *   live site → https://hellofi.in
 * Used for canonical links, share previews and robots.txt.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_APP_URL || "https://test.hellofi.in"
).replace(/\/+$/, "");

/** Google may only see the live site; every other address is blocked. */
export const IS_LIVE_SITE = /^https:\/\/(www\.)?hellofi\.in$/.test(SITE_URL);

export const SITE_NAME = "HelloFi";

/** "/stories" → "https://hellofi.in/stories" */
export const absoluteUrl = (path: string) => new URL(path, SITE_URL).toString();
