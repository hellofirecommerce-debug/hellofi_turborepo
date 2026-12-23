// components/ui/RichText.tsx
// Safely renders HTML saved by the admin rich text editor (see lib/utlils/richText.ts).
import { Fragment, type ReactNode } from "react";
import {
  looksLikeHtml,
  parseArticle,
  parseRichText,
  type RichNode,
} from "../../lib/utlils/richText";

const CLASSES: Record<string, string> = {
  p: "mb-2 last:mb-0",
  strong: "font-semibold text-gray-800",
  em: "italic",
  u: "underline",
  s: "line-through",
  code: "rounded bg-gray-100 px-1 py-0.5 font-mono text-[0.9em]",
  h1: "mt-3 mb-2 text-lg font-bold text-hf-title first:mt-0",
  h2: "mt-3 mb-2 text-base font-bold text-hf-title first:mt-0",
  h3: "mt-3 mb-1.5 text-sm font-bold text-hf-title first:mt-0",
  h4: "mt-2 mb-1 text-sm font-semibold text-hf-title first:mt-0",
  ul: "mb-2 list-disc space-y-1 pl-5 last:mb-0",
  ol: "mb-2 list-decimal space-y-1 pl-5 last:mb-0",
  li: "",
  blockquote: "mb-2 border-l-2 border-card-border pl-3 italic text-gray-500",
  a: "text-sell-blue underline underline-offset-2",
};

// full page text (stories): bigger headings, images and tables
const ARTICLE_CLASSES: Record<string, string> = {
  ...CLASSES,
  p: "mb-5 last:mb-0",
  h2: "mt-9 mb-4 scroll-mt-28 border-t-2 border-sell-blue/50 pt-5 text-lg font-bold text-hf-title first:mt-0 first:border-t-0 first:pt-0 sm:text-xl",
  h3: "mt-6 mb-2 scroll-mt-28 text-base font-bold text-hf-title first:mt-0 sm:text-lg",
  h4: "mt-5 mb-2 text-base font-semibold text-hf-title first:mt-0",
  ul: "mb-4 list-disc space-y-1.5 pl-6 last:mb-0",
  ol: "mb-4 list-decimal space-y-1.5 pl-6 last:mb-0",
  blockquote:
    "my-6 rounded-r-lg border-l-4 border-sell-blue bg-[#F6F5F0] px-5 py-4 italic text-gray-700 before:block before:h-7 before:text-4xl before:not-italic before:leading-none before:text-sell-blue/50 before:content-['“']",
  figure: "my-6 first:mt-0",
  figcaption: "mt-2 text-center text-sm text-gray-500",
  table: "w-full border-collapse text-sm",
  th: "border border-card-border bg-[#F0F4FF] px-3 py-2 text-left font-semibold",
  td: "border border-card-border px-3 py-2 align-top",
};

// big first letter of the first paragraph
const DROP_CAP =
  "[&>p:first-of-type]:first-letter:float-left [&>p:first-of-type]:first-letter:mr-3 [&>p:first-of-type]:first-letter:text-5xl [&>p:first-of-type]:first-letter:font-medium [&>p:first-of-type]:first-letter:leading-[0.95] [&>p:first-of-type]:first-letter:text-hf-title";

const BLOCK_TAGS = new Set([
  "p", "h1", "h2", "h3", "h4", "ul", "ol", "blockquote", "figure", "table",
]);

const MEDIA_TAGS = new Set([
  "figure", "figcaption", "table", "thead", "tbody", "tr", "th", "td",
]);
// no text is allowed directly inside these
const ROW_TAGS = new Set(["table", "thead", "tbody", "tr"]);

function render(nodes: RichNode[], article: boolean): ReactNode {
  return nodes.map((n, i) => {
    if (n.type === "text") return <Fragment key={i}>{n.text}</Fragment>;
    if (n.type === "img") {
      if (!article) return null;
      return (
        // eslint-disable-next-line @next/next/no-img-element -- size is unknown
        <img
          key={i}
          src={n.src}
          alt={n.alt}
          loading="lazy"
          className="h-auto w-full rounded-xl"
        />
      );
    }
    if (n.tag === "br") return <br key={i} />;

    const children = render(
      ROW_TAGS.has(n.tag)
        ? n.children.filter((c) => c.type !== "text")
        : n.children,
      article,
    );
    // the page title is the only h1 of an article
    const tag = article && n.tag === "h1" ? "h2" : n.tag;
    const className = (article ? ARTICLE_CLASSES : CLASSES)[tag];

    if (!article && MEDIA_TAGS.has(tag)) {
      return <Fragment key={i}>{children}</Fragment>;
    }
    if (tag === "table") {
      return (
        <div key={i} className="mb-4 overflow-x-auto">
          <table className={className}>{children}</table>
        </div>
      );
    }

    if (n.tag === "a") {
      if (!n.href) return <Fragment key={i}>{children}</Fragment>;
      const external = /^https?:/i.test(n.href);
      return (
        <a
          key={i}
          href={n.href}
          className={className}
          {...(external && { target: "_blank", rel: "noopener noreferrer nofollow" })}
        >
          {children}
        </a>
      );
    }

    // a <div> with paragraphs inside (old blogs) can't be a <p>
    const isWrapper =
      tag === "p" &&
      n.children.some((c) => c.type === "el" && BLOCK_TAGS.has(c.tag));
    const Tag = isWrapper ? "div" : tag;
    return (
      <Tag key={i} id={n.id} className={className}>
        {children}
      </Tag>
    );
  });
}

interface Props {
  content: string | null | undefined;
  className?: string;
  /** a full page of text: also shows images and tables */
  article?: boolean;
}

export function RichText({ content, className = "", article = false }: Props) {
  if (!content) return null;

  // plain text (no markup): keep the admin's line breaks
  if (!looksLikeHtml(content)) {
    return <div className={`whitespace-pre-line ${className}`}>{content}</div>;
  }

  const nodes = article ? parseArticle(content).nodes : parseRichText(content);
  return (
    <div className={article ? `${DROP_CAP} ${className}` : className}>
      {render(nodes, article)}
    </div>
  );
}
