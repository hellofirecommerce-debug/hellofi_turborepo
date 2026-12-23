import Link from "next/link";
import type { StoryCategory } from "../../../lib/types/story.types";

interface Props {
  categories: StoryCategory[];
  active?: string;
}

export function CategoryTabs({ categories, active }: Props) {
  const tabs = [{ name: "All", slug: undefined }, ...categories];
  return (
    <nav
      aria-label="Story categories"
      className="scrollbar-hide -mx-4 flex gap-2.5 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0"
    >
      {tabs.map(({ name, slug }) => {
        const selected = slug === active;
        return (
          <Link
            key={slug ?? "all"}
            href={slug ? `/stories?category=${encodeURIComponent(slug)}` : "/stories"}
            scroll={false}
            aria-current={selected ? "page" : undefined}
            className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition ${
              selected
                ? "border-sell-blue bg-[#E5EEFF] text-sell-blue"
                : "border-[#DCE3F0] bg-white text-gray-600 hover:border-sell-blue hover:text-sell-blue"
            }`}
          >
            {name}
          </Link>
        );
      })}
    </nav>
  );
}
