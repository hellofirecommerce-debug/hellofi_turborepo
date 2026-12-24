// /stories
import { getStories, getStoryCategories } from "../../../lib/data/story.data";
import { fetchHomeVideoStories } from "../../../lib/data/video-reviews";
import { ListMessage } from "../../profile/shared/components/ListMessage";
import { CategoryTabs } from "../components/CategoryTabs";
import { FeaturedStory } from "../components/FeaturedStory";
import { NewsletterCard } from "../components/NewsletterCard";
import { StoryGrid } from "../components/StoryGrid";
import { StorySearch } from "../components/StorySearch";
import { VideoReviews } from "../components/VideoReviews";

const GRID_SIZE = 9;

interface Props {
  category?: string;
  search?: string;
  h1?: string;
}

export async function StoriesPage({ category, search, h1 }: Props) {
  const [categories, result, videos] = await Promise.all([
    getStoryCategories(),
    // one extra: the newest story is shown big at the top
    getStories({ category, search, limit: GRID_SIZE + 1 }),
    fetchHomeVideoStories(),
  ]);
  const stories = result?.stories ?? [];
  // search results are a plain list
  const featured = search ? undefined : stories[0];
  const rest = (featured ? stories.slice(1) : stories).slice(0, GRID_SIZE);

  return (
    <div className="bg-[#FAF9FF]">
      <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 pb-24 pt-8 sm:px-6 sm:pt-10 lg:px-8 lg:pb-16">
        <header className="flex flex-col gap-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-sell-blue">
                HelloFi Stories
              </p>
              <h1 className="mt-1.5 text-2xl font-bold text-hf-title sm:text-3xl">
                {h1 ?? "Guides, Stories & Real Experiences"}
              </h1>
              <p className="mt-1.5 text-sm text-gray-500">
                Tips for buyers and sellers · Customer stories · Everything
                recommerce
              </p>
            </div>
            <StorySearch search={search} category={category} />
          </div>
          <CategoryTabs categories={categories} active={category} />
        </header>

        {!result ? (
          <ListMessage
            title="We couldn't load the stories"
            text="Please refresh the page and try again."
          />
        ) : stories.length === 0 ? (
          <ListMessage
            title={search ? "No stories found" : "No stories here yet"}
            text={search ? "Try another word." : "New stories are coming soon."}
            action={
              search || category
                ? { label: "See all stories", href: "/stories" }
                : undefined
            }
          />
        ) : (
          <>
            {featured && <FeaturedStory story={featured} />}
            {rest.length > 0 && (
              <section>
                <h2 className="mb-5 text-xl font-semibold text-hf-title">
                  {search ? `Results for “${search}”` : "Latest Stories"}
                </h2>
                <StoryGrid
                  key={`${category}|${search}`}
                  initial={rest}
                  initialOffset={rest.length + (featured ? 1 : 0)}
                  total={result.total}
                  filter={{ category, search }}
                />
              </section>
            )}
          </>
        )}

        <VideoReviews videos={videos} />
        <NewsletterCard />
      </div>
    </div>
  );
}
