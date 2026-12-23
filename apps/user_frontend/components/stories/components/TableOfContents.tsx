"use client";
import { useEffect, useState } from "react";
import type { ArticleHeading } from "../../../lib/utlils/richText";

/** a heading counts as "being read" once it is under the fixed site header */
const HEADER_OFFSET = 140;

export function TableOfContents({ headings }: { headings: ArticleHeading[] }) {
  const [active, setActive] = useState(headings[0]?.id);

  useEffect(() => {
    const update = () => {
      let current = headings[0]?.id;
      for (const { id } of headings) {
        const top = document.getElementById(id)?.getBoundingClientRect().top;
        if (top === undefined || top > HEADER_OFFSET) break;
        current = id;
      }
      setActive(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [headings]);

  if (headings.length === 0) return null;

  return (
    <nav aria-label="Table of contents">
      <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
        Table of contents
      </p>
      <ul className="thin-scrollbar mt-4 max-h-[50vh] overflow-y-auto">
        {headings.map(({ id, text, level }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={active === id ? "location" : undefined}
              className={`block border-l-2 py-1.5 pr-2 text-sm leading-snug transition ${
                level === 3 ? "pl-6" : "pl-3"
              } ${
                active === id
                  ? "border-sell-blue font-semibold text-sell-blue"
                  : "border-[#DCE3F0] text-gray-500 hover:text-hf-title"
              }`}
            >
              {text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
