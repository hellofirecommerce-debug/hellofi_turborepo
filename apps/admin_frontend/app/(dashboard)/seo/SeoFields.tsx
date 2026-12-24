"use client";
import React, { useRef } from "react";
import {
  SEO_LIMITS,
  SEO_WORDS,
  SeoPageType,
  SeoTexts,
  SeoWordValues,
  fillSeoWords,
  getSeoPageType,
  seoWordsError,
} from "@repo/validations";
import { Label } from "@repo/ui";
import { SITE_URL } from "./types";

export type SeoTextValues = Pick<
  SeoTexts,
  "metaTitle" | "metaDescription" | "h1"
>;
type Field = keyof SeoTextValues;

const FIELDS: { key: Field; label: string; rows: number; best?: number }[] = [
  { key: "metaTitle", label: "Meta Title", rows: 1, best: 60 },
  { key: "metaDescription", label: "Meta Description", rows: 3, best: 160 },
  { key: "h1", label: "H1 Heading", rows: 1 },
];

/** message of the first field with a wrong {word}, or "" */
export const findTextError = (type: SeoPageType, texts: SeoTextValues) => {
  for (const { key, label } of FIELDS) {
    const error = seoWordsError(type, texts[key]);
    if (error) return `${label}: ${error}`;
  }
  return "";
};

interface Props {
  pageType: SeoPageType;
  path: string;
  words: SeoWordValues;
  values: SeoTextValues;
  onChange: (values: SeoTextValues) => void;
  /** used for empty fields and shown in them */
  fallback?: SeoTextValues;
}

export function SeoFields({
  pageType,
  path,
  words,
  values,
  onChange,
  fallback,
}: Props) {
  // clicking a word adds it to the field that was used last
  const lastField = useRef<Field>("metaTitle");
  const inputs = useRef<Partial<Record<Field, HTMLTextAreaElement | null>>>({});

  const shown = (key: Field) =>
    fillSeoWords(values[key].trim() || fallback?.[key] || "", words);

  const addWord = (word: string) => {
    const key = lastField.current;
    const input = inputs.current[key];
    const text = values[key];
    const start = input?.selectionStart ?? text.length;
    const end = input?.selectionEnd ?? text.length;
    onChange({
      ...values,
      [key]: `${text.slice(0, start)}{${word}}${text.slice(end)}`,
    });
    const caret = start + word.length + 2;
    requestAnimationFrame(() => {
      input?.focus();
      input?.setSelectionRange(caret, caret);
    });
  };

  const allowed = getSeoPageType(pageType).words;

  return (
    <div className="flex flex-col gap-4">
      {allowed.length > 0 && (
        <div className="rounded-lg bg-gray-50 p-3">
          <p className="text-xs text-gray-500">
            Click a word to add it. Each page fills in its own value.
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {allowed.map((word) => (
              <button
                key={word}
                type="button"
                title={SEO_WORDS[word]}
                onClick={() => addWord(word)}
                className="rounded-md border border-gray-200 bg-white px-2 py-1 font-mono text-xs text-gray-700 hover:border-[rgb(33,76,123)] hover:text-[rgb(33,76,123)]"
              >
                {`{${word}}`}
              </button>
            ))}
          </div>
        </div>
      )}

      {FIELDS.map(({ key, label, rows, best }) => {
        const length = shown(key).length;
        const error = seoWordsError(pageType, values[key]);
        return (
          <div key={key} className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor={`seo-${key}`}>{label}</Label>
              {best && (
                <span
                  className={`text-xs ${length > best ? "text-amber-600" : "text-gray-400"}`}
                >
                  {length} / {best} letters
                </span>
              )}
            </div>
            <textarea
              id={`seo-${key}`}
              ref={(el) => {
                inputs.current[key] = el;
              }}
              rows={rows}
              maxLength={SEO_LIMITS[key]}
              value={values[key]}
              placeholder={fallback?.[key]}
              onFocus={() => {
                lastField.current = key;
              }}
              onChange={(e) =>
                onChange({
                  ...values,
                  [key]: e.target.value.replace(/\n/g, " "),
                })
              }
              className="w-full resize-y rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-400"
            />
            {error && <span className="text-xs text-red-500">{error}</span>}
          </div>
        );
      })}

      <div className="rounded-lg border border-gray-200 p-4">
        <p className="mb-2 text-xs font-medium text-gray-400">Google preview</p>
        <p className="truncate text-xs text-gray-600">{SITE_URL + path}</p>
        <p className="mt-0.5 truncate text-lg text-[#1a0dab]">
          {shown("metaTitle")}
        </p>
        <p className="line-clamp-2 text-sm text-gray-600">
          {shown("metaDescription")}
        </p>
        <p className="mt-3 border-t border-gray-100 pt-2 text-xs text-gray-500">
          Heading on the page (H1):{" "}
          <span className="font-semibold text-gray-800">{shown("h1")}</span>
        </p>
      </div>
    </div>
  );
}
