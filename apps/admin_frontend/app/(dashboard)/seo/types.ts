import type { SeoPageType, SeoTexts, SeoWordValues } from "@repo/validations";

export interface SeoTemplate extends SeoTexts {
  pageType: SeoPageType;
  /** false = still the built-in text */
  isChanged: boolean;
}

export interface SeoPageRow {
  path: string;
  pageType: SeoPageType;
  label: string;
  /** hidden from Google unless staff allow it */
  unlisted: boolean;
  words: { word: string; value: string }[];
  /** null = the page uses the default format */
  own: {
    metaTitle: string | null;
    metaDescription: string | null;
    h1: string | null;
    indexable: boolean | null;
  } | null;
}

export const toWordValues = (words: SeoPageRow["words"]): SeoWordValues =>
  Object.fromEntries(words.map((w) => [w.word, w.value]));

/** the customer website, only shown as text in the preview */
export const SITE_URL = "https://hellofi.in";
