// Small HTML helper: everything put into html`…` is escaped, so a customer's
// name or a staff message can never add its own HTML to a mail.
class SafeHtml {
  constructor(readonly value: string) {}
  toString() {
    return this.value;
  }
}
export type { SafeHtml };

type Part = SafeHtml | string | number | null | undefined | false | Part[];

const escape = (text: string) =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const render = (part: Part): string => {
  if (part === null || part === undefined || part === false) return "";
  if (Array.isArray(part)) return part.map(render).join("");
  return part instanceof SafeHtml ? part.value : escape(String(part));
};

export const html = (strings: TemplateStringsArray, ...parts: Part[]) =>
  new SafeHtml(
    strings.reduce((out, s, i) => out + s + render(parts[i] ?? null), ""),
  );

const KEEP_TAGS = new Set("p br b strong i em u ul ol li".split(" "));

/**
 * Text formatted by staff: keeps only bold, italic, underline, lists and
 * paragraphs, without any attributes. Everything else is removed.
 */
export const cleanHtml = (raw: string) =>
  raw
    .replace(/<(script|style)\b[\s\S]*?<\/\1\s*>/gi, "")
    .split(/(<[^>]*>)/)
    .map((part, i) => {
      if (i % 2 === 0) return part.replace(/</g, "&lt;").replace(/>/g, "&gt;");
      const [, close, name] = /^<(\/?)([a-z0-9]+)/i.exec(part) ?? [];
      const tag = name?.toLowerCase() === "div" ? "p" : name?.toLowerCase();
      return tag && KEEP_TAGS.has(tag) ? `<${close}${tag}>` : "";
    })
    .join("");

/** the same as part of a mail */
export const formatted = (raw: string) => new SafeHtml(cleanHtml(raw));

/** plain text version of a mail (some mail apps show it, spam filters want it) */
export const toText = (page: string) =>
  page
    .replace(/<head[\s\S]*?<\/head>/g, "")
    .replace(/<div\s+data-preheader[\s\S]*?<\/div>/g, "")
    .replace(/\s+/g, " ") // line breaks of the template itself
    .replace(/ >/g, ">")
    .replace(
      /<a\b[^>]*href="(https?:[^"]*)"[^>]*>([\s\S]*?)<\/a>/g,
      (_, url, label) =>
        label.trim().startsWith("<img") ? "" : `${label.trim()} (${url})`,
    )
    .replace(/<\/(p|div|tr|h1|h2|table|li)>|<br\s*\/?>/g, "\n")
    .replace(/<\/td>/g, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/[ \t]+/g, " ")
    .replace(/\s*\n\s*/g, "\n")
    .trim();
