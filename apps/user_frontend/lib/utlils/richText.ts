// lib/utlils/richText.ts
// Turns rich-text-editor HTML (admin BlockNote output) into a safe node tree.
// Nothing is ever injected as raw HTML: only allow-listed tags survive, every
// attribute except a vetted <a href> / <img src, alt> is dropped, and text is rendered by React
// (so it is always escaped). <script>/<style>/etc. are removed with their content.

export type RichNode =
  | { type: "text"; text: string }
  | { type: "img"; src: string; alt: string }
  | { type: "el"; tag: RichTag; href?: string; id?: string; children: RichNode[] };

export type RichTag =
  | "p" | "br" | "strong" | "em" | "u" | "s" | "code"
  | "h1" | "h2" | "h3" | "h4" | "ul" | "ol" | "li" | "blockquote" | "a"
  | "figure" | "figcaption" | "table" | "thead" | "tbody" | "tr" | "th" | "td";

const TAG_ALIASES: Record<string, RichTag> = {
  p: "p", div: "p", br: "br",
  strong: "strong", b: "strong",
  em: "em", i: "em",
  u: "u", s: "s", strike: "s", del: "s",
  code: "code",
  h1: "h1", h2: "h2", h3: "h3", h4: "h4", h5: "h4", h6: "h4",
  ul: "ul", ol: "ol", li: "li",
  blockquote: "blockquote", a: "a",
  figure: "figure", figcaption: "figcaption",
  table: "table", thead: "thead", tbody: "tbody", tr: "tr", th: "th", td: "td",
};

const VOID_TAGS = new Set(["br", "img", "hr", "input", "meta", "link", "source", "wbr"]);
const DROP_WITH_CONTENT = new Set([
  "script", "style", "iframe", "object", "embed", "noscript", "template", "svg", "math",
]);

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ",
  ndash: "–", mdash: "—", hellip: "…", rsquo: "’", lsquo: "‘",
  rdquo: "”", ldquo: "“", bull: "•", rupee: "₹", times: "×",
};

export function decodeEntities(s: string) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, code: string) => {
    if (code[0] === "#") {
      const n =
        code[1] === "x" || code[1] === "X"
          ? parseInt(code.slice(2), 16)
          : parseInt(code.slice(1), 10);
      return Number.isFinite(n) && n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : m;
    }
    return NAMED_ENTITIES[code.toLowerCase()] ?? m;
  });
}

function attribute(attrs: string, name: "href" | "src" | "alt") {
  const m = attrs.match(
    new RegExp(`(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"),
  );
  return m ? decodeEntities(m[1] ?? m[2] ?? m[3] ?? "").trim() : undefined;
}

function safeHref(attrs: string): string | undefined {
  const raw = attribute(attrs, "href");
  if (!raw) return undefined;
  // strip control chars / whitespace that browsers ignore inside schemes
  // eslint-disable-next-line no-control-regex -- intentional: defeats "java\tscript:" tricks
  const compact = raw.replace(/[\u0000- ]/g, "");
  if (/^(https?:|mailto:|tel:)/i.test(compact)) return raw;
  if (/^\/(?!\/)/.test(compact) || compact.startsWith("#")) return raw;
  return undefined; // javascript:, data:, protocol-relative, etc.
}

export function parseRichText(html: string | null | undefined): RichNode[] {
  if (!html) return [];
  const root: RichNode[] = [];
  const stack: { tag: RichTag; node: Extract<RichNode, { type: "el" }> }[] = [];
  const current = () => (stack.length ? stack[stack.length - 1]!.node.children : root);

  const tokens = html.replace(/<!--[\s\S]*?-->/g, "").split(/(<[^>]*>)/);
  let dropping: string | null = null;

  for (const token of tokens) {
    if (!token) continue;

    const tagMatch = token.match(/^<\s*(\/)?\s*([a-zA-Z][a-zA-Z0-9-]*)([^>]*)>$/);
    if (!tagMatch) {
      if (token.startsWith("<")) continue; // malformed / doctype / stray "<"
      if (!dropping) current().push({ type: "text", text: decodeEntities(token) });
      continue;
    }

    const closing = !!tagMatch[1];
    const name = tagMatch[2]!.toLowerCase();
    const attrs = tagMatch[3] ?? "";

    if (dropping) {
      if (closing && name === dropping) dropping = null;
      continue;
    }
    if (DROP_WITH_CONTENT.has(name)) {
      if (!closing && !/\/\s*$/.test(attrs)) dropping = name;
      continue;
    }

    if (name === "img") {
      const src = attribute(attrs, "src");
      if (src && /^https?:\/\//i.test(src)) {
        current().push({ type: "img", src, alt: attribute(attrs, "alt") ?? "" });
      }
      continue;
    }

    const tag = TAG_ALIASES[name];
    if (!tag) continue; // unknown tag: drop the tag, keep its text

    if (closing) {
      const idx = stack.map((s) => s.tag).lastIndexOf(tag);
      if (idx !== -1) stack.length = idx;
      continue;
    }

    if (tag === "br" || VOID_TAGS.has(name)) {
      if (tag === "br") current().push({ type: "el", tag: "br", children: [] });
      continue;
    }

    const node: Extract<RichNode, { type: "el" }> = {
      type: "el",
      tag,
      children: [],
      ...(tag === "a" ? { href: safeHref(attrs) } : {}),
    };
    current().push(node);
    stack.push({ tag, node });
  }

  return root;
}

export interface ArticleHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

const plainText = (nodes: RichNode[]): string =>
  nodes
    .map((n) =>
      n.type === "text" ? n.text : n.type === "el" ? plainText(n.children) : "",
    )
    .join("");

const hasImage = (nodes: RichNode[]): boolean =>
  nodes.some((n) => n.type === "img" || (n.type === "el" && hasImage(n.children)));

const hasTag = (nodes: RichNode[], tags: RichTag[]): boolean =>
  nodes.some(
    (n) => n.type === "el" && (tags.includes(n.tag) || hasTag(n.children, tags)),
  );

/** old blogs: blank paragraphs are removed, a paragraph with only a picture is a figure */
const tidyParagraphs = (nodes: RichNode[]): RichNode[] =>
  nodes.flatMap((n): RichNode[] => {
    if (n.type !== "el") return [n];
    if (n.tag !== "p" || plainText(n.children).trim()) {
      return [{ ...n, children: tidyParagraphs(n.children) }];
    }
    return hasImage(n.children) ? [{ ...n, tag: "figure" as const }] : [];
  });

const HEADING_UP: Partial<Record<RichTag, RichTag>> = { h3: "h2", h4: "h3" };
const raiseHeadings = (nodes: RichNode[]): RichNode[] =>
  nodes.map((n) =>
    n.type === "el"
      ? { ...n, tag: HEADING_UP[n.tag] ?? n.tag, children: raiseHeadings(n.children) }
      : n,
  );

/** parses a story and gives its headings an id, for the table of contents */
export function parseArticle(html: string) {
  let nodes = tidyParagraphs(parseRichText(html));
  // most old blogs start at h3: their main headings become h2
  if (!hasTag(nodes, ["h1", "h2"])) nodes = raiseHeadings(nodes);
  const headings: ArticleHeading[] = [];
  const walk = (list: RichNode[]) => {
    for (const n of list) {
      if (n.type !== "el") continue;
      if (n.tag !== "h1" && n.tag !== "h2" && n.tag !== "h3") {
        walk(n.children);
        continue;
      }
      const text = plainText(n.children).replace(/\s+/g, " ").trim();
      if (!text) continue;
      n.id = `section-${headings.length + 1}`;
      headings.push({ id: n.id, text, level: n.tag === "h3" ? 3 : 2 });
    }
  };
  walk(nodes);
  return { nodes, headings };
}

export const getArticleHeadings = (html: string) => parseArticle(html).headings;

/** True when the string contains anything that looks like markup. */
export function looksLikeHtml(s: string | null | undefined) {
  return !!s && /<\/?[a-z][\s\S]*>/i.test(s);
}
