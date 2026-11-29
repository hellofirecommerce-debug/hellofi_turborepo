// components/ui/RichText.tsx
// Safely renders HTML saved by the admin rich text editor (see lib/utlils/richText.ts).
import { Fragment, type ReactNode } from "react";
import {
  looksLikeHtml,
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

function render(nodes: RichNode[]): ReactNode {
  return nodes.map((n, i) => {
    if (n.type === "text") return <Fragment key={i}>{n.text}</Fragment>;
    if (n.tag === "br") return <br key={i} />;

    const children = render(n.children);
    const className = CLASSES[n.tag];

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

    const Tag = n.tag;
    return (
      <Tag key={i} className={className}>
        {children}
      </Tag>
    );
  });
}

interface Props {
  content: string | null | undefined;
  className?: string;
}

export function RichText({ content, className = "" }: Props) {
  if (!content) return null;

  // plain text (no markup): keep the admin's line breaks
  if (!looksLikeHtml(content)) {
    return <div className={`whitespace-pre-line ${className}`}>{content}</div>;
  }

  return <div className={className}>{render(parseRichText(content))}</div>;
}
