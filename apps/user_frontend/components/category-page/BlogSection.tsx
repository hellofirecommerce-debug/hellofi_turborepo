// components/category-page/BlogSection.tsx
import Link from "next/link";
import { getStories } from "../../lib/data/story.data";
import { StoryCard } from "../stories/components/StoryCard";

/** the newest stories from the admin panel; hidden while there are none */
export async function BlogSection() {
  const stories = (await getStories({ offset: 0, limit: 3 }))?.stories ?? [];
  if (!stories.length) return null;

  return (
    <section className="max-w-7xl mx-auto px-4 py-8 sm:py-10 lg:py-14">
      <div className="flex items-start justify-between gap-4 mb-5 sm:mb-6">
        <div>
          <p className="text-[10px] sm:text-xs font-bold tracking-widest uppercase text-primary mb-1.5">
            Learn Before You Buy
          </p>
          <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-black">
            From the HelloFi Blog
          </h2>
        </div>

        <Link
          href="/stories"
          className="shrink-0 flex items-center gap-1 text-xs sm:text-sm font-medium text-primary hover:underline whitespace-nowrap mt-1"
        >
          View all articles →
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        {stories.map((story) => (
          <StoryCard key={story.id} story={story} />
        ))}
      </div>
    </section>
  );
}
