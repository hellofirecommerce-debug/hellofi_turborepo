"use client";
import { useState } from "react";
import Image from "next/image";
import { Play } from "lucide-react";
import type { VideoStory } from "../../home/StoriesAndReviewsSection";

export function VideoReviews({ videos }: { videos: VideoStory[] }) {
  const [playing, setPlaying] = useState<string | null>(null);
  if (videos.length === 0) return null;

  return (
    <section>
      <p className="text-xs font-bold uppercase tracking-wider text-sell-blue">
        Real customers
      </p>
      <h2 className="mt-1 text-xl font-semibold text-hf-title">Video reviews</h2>
      <div className="scrollbar-hide -mx-4 mt-5 flex snap-x scroll-px-4 gap-4 overflow-x-auto px-4 sm:mx-0 sm:scroll-px-0 sm:px-0 lg:gap-5">
        {videos.map((v) => (
          <article
            key={v.videoUrl}
            className="w-[75vw] max-w-72 shrink-0 snap-start overflow-hidden rounded-xl border border-[#E4E9F4] bg-white sm:w-72"
          >
            <div className="relative aspect-[4/5] bg-gray-900">
              {playing === v.videoUrl ? (
                <video
                  src={v.videoUrl}
                  poster={v.thumbnailUrl}
                  controls
                  autoPlay
                  playsInline
                  className="h-full w-full object-contain"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setPlaying(v.videoUrl)}
                  aria-label={`Play video${v.title ? `: ${v.title}` : ""}`}
                  className="group relative block h-full w-full cursor-pointer"
                >
                  {v.thumbnailUrl && (
                    <Image
                      src={v.thumbnailUrl}
                      alt=""
                      fill
                      sizes="288px"
                      className="object-cover"
                    />
                  )}
                  <span className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-sell-blue text-white shadow-lg transition group-hover:scale-110">
                    <Play size={20} fill="currentColor" />
                  </span>
                </button>
              )}
            </div>
            {v.title && (
              <p className="line-clamp-2 p-4 text-sm font-medium text-hf-title">
                {v.title}
              </p>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
