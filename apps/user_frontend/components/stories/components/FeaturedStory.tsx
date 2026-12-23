import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { StoryCardData } from "../../../lib/types/story.types";
import { CategoryBadge } from "./CategoryBadge";
import { ReadTime } from "./ReadTime";
import { StoryByline } from "./StoryByline";
import { StoryImage } from "./StoryImage";

/** the newest story, shown big at the top */
export function FeaturedStory({ story }: { story: StoryCardData }) {
  return (
    <Link
      href={`/stories/${story.slug}`}
      className="group grid overflow-hidden rounded-2xl border border-[#E4E9F4] bg-white shadow-[0_2px_10px_rgba(20,50,110,0.05)] md:grid-cols-2"
    >
      <div className="relative aspect-[16/10] overflow-hidden md:aspect-auto md:min-h-80">
        <StoryImage
          src={story.image}
          sizes="(max-width: 768px) 100vw, 640px"
          priority
        />
      </div>
      <div className="flex flex-col justify-center p-5 sm:p-8">
        <div className="flex flex-wrap items-center gap-3">
          <CategoryBadge category={story.categories[0]} />
          <ReadTime minutes={story.readMinutes} />
        </div>
        <h2 className="mt-4 line-clamp-4 text-xl font-bold leading-snug text-hf-title sm:text-2xl lg:text-[28px]">
          {story.title}
        </h2>
        <div className="mt-6 flex items-end justify-between gap-4 sm:mt-8">
          <StoryByline story={story} />
          <span className="flex shrink-0 items-center gap-1.5 text-sm font-semibold text-sell-blue">
            Read story <ArrowRight size={15} />
          </span>
        </div>
      </div>
    </Link>
  );
}
