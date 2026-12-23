import Link from "next/link";
import type { StoryCardData } from "../../../lib/types/story.types";
import { CategoryBadge } from "./CategoryBadge";
import { ReadTime } from "./ReadTime";
import { StoryByline } from "./StoryByline";
import { StoryImage } from "./StoryImage";

export function StoryCard({ story }: { story: StoryCardData }) {
  return (
    <Link
      href={`/stories/${story.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-[#E4E9F4] bg-white shadow-[0_2px_10px_rgba(20,50,110,0.05)]"
    >
      <div className="relative aspect-[16/9] overflow-hidden">
        <StoryImage
          src={story.image}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px"
        />
      </div>
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <CategoryBadge category={story.categories[0]} />
          <ReadTime minutes={story.readMinutes} />
        </div>
        <h3 className="mb-4 mt-3 line-clamp-3 text-base font-semibold leading-snug text-hf-title">
          {story.title}
        </h3>
        <div className="mt-auto">
          <StoryByline story={story} />
        </div>
      </div>
    </Link>
  );
}
