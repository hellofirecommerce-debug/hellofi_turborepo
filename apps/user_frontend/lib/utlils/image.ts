// lib/utlils/image.ts
// Image/video keys from the backend are relative to the CDN (NEXT_PUBLIC_CDN_URL).
// Absolute URLs (some older rows store them) are returned unchanged.
const CDN = (process.env.NEXT_PUBLIC_CDN_URL ?? "").replace(/\/+$/, "");

export function toImageUrl(path?: string | null) {
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return path;
  return `${CDN}/${path.replace(/^\/+/, "")}`;
}
