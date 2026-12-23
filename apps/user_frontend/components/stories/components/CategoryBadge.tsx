import type { StoryCategory } from "../../../lib/types/story.types";

const TONES = [
  "bg-[#DBE8FF] text-[#0052CC]",
  "bg-[#FFE8CC] text-[#A34E00]",
  "bg-[#DDF5E3] text-[#1B6E3C]",
  "bg-[#FDE2E4] text-[#B42334]",
  "bg-[#ECE4FF] text-[#5B3FD6]",
];

/** a category always gets the same colour */
const toneOf = (slug: string) =>
  TONES[[...slug].reduce((sum, c) => sum + c.charCodeAt(0), 0) % TONES.length];

export function CategoryBadge({ category }: { category?: StoryCategory }) {
  if (!category) return null;
  return (
    <span
      className={`rounded px-2 py-1 text-[10px] font-semibold uppercase tracking-wide ${toneOf(category.slug)}`}
    >
      {category.name}
    </span>
  );
}
