import Link from "next/link";
import type { StoryCardData } from "../../../lib/types/story.types";

export function RelatedArticles({ stories }: { stories: StoryCardData[] }) {
  if (stories.length === 0) return null;
  return (
    <section className="rounded-xl border border-[#DCE3F0] bg-white p-5">
      <h2 className="font-semibold text-sell-blue">Related Articles</h2>
      <ul className="mt-2 divide-y divide-[#E8EDF6]">
        {stories.map((s) => (
          <li key={s.id}>
            <Link href={`/stories/${s.slug}`} className="group block py-3">
              <span className="line-clamp-3 text-sm font-semibold leading-snug text-hf-title group-hover:text-sell-blue">
                {s.title}
              </span>
              <span className="mt-1 block text-xs text-gray-500">
                Read time: {s.readMinutes} min
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
