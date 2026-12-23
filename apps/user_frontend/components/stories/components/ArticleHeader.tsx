import Link from "next/link";
import { ArrowLeft, Clock } from "lucide-react";
import type { StoryDetail } from "../../../lib/types/story.types";
import { formatDate } from "../../../lib/utlils/date";

export function ArticleHeader({ story }: { story: StoryDetail }) {
  const author = [story.authorName || "HelloFi Team", story.authorDesignation]
    .filter(Boolean)
    .join(" · ");

  return (
    <header className="bg-[#0B1626] text-white">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <div className="lg:mx-auto lg:max-w-3xl">
          <Link
            href="/stories"
            className="inline-flex items-center gap-2 text-sm text-gray-300 transition hover:text-white sm:text-base"
          >
            <ArrowLeft size={18} /> All Stories
          </Link>
          {story.categories.length > 0 && (
            <p className="mt-6 text-xs font-bold uppercase tracking-wider text-[#5B9BFF]">
              {story.categories.map((c) => c.name).join(" · ")}
            </p>
          )}
          <h1 className="mt-2 text-2xl font-bold leading-tight sm:text-4xl">
            {story.title}
          </h1>
          {story.metaDescription && (
            <p className="mt-4 text-sm leading-relaxed text-gray-300 sm:text-base">
              {story.metaDescription}
            </p>
          )}
          <div className="mt-6 flex items-center gap-3 text-sm text-gray-300">
            <span
              aria-hidden
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sell-blue text-xs font-bold text-white"
            >
              HF
            </span>
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-6">
              <span className="font-medium text-white">{author}</span>
              <time dateTime={story.publishedAt}>
                {formatDate(story.publishedAt)}
              </time>
              <span className="flex items-center gap-1.5">
                <Clock size={14} /> {story.readMinutes} min read
              </span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
