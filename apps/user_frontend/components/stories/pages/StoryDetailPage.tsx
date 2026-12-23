// /stories/<slug>
import { getStories } from "../../../lib/data/story.data";
import type { StoryDetail } from "../../../lib/types/story.types";
import { getArticleHeadings } from "../../../lib/utlils/richText";
import { RichText } from "../../ui/RichText";
import { ArticleHeader } from "../components/ArticleHeader";
import { ArticleSummary } from "../components/ArticleSummary";
import { RelatedArticles } from "../components/RelatedArticles";
import { ShareArticle } from "../components/ShareArticle";
import { TableOfContents } from "../components/TableOfContents";

const RELATED = 4;

export async function StoryDetailPage({ story }: { story: StoryDetail }) {
  // newest stories of the same category (one extra: this story can be among them)
  const sameCategory = await getStories({
    category: story.categories[0]?.slug,
    limit: RELATED + 1,
  });
  const related = (sameCategory?.stories ?? [])
    .filter((s) => s.id !== story.id)
    .slice(0, RELATED);

  return (
    <article className="bg-white">
      <ArticleHeader story={story} />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 pb-24 pt-8 sm:px-6 lg:grid-cols-[210px_minmax(0,1fr)] lg:px-8 lg:pb-16 lg:pt-10 xl:grid-cols-[220px_minmax(0,1fr)_270px]">
        <aside className="order-2 flex flex-col gap-8 self-start lg:sticky lg:top-28 lg:order-none">
          <div className="hidden lg:block">
            <TableOfContents headings={getArticleHeadings(story.content)} />
          </div>
          <ShareArticle title={story.title} />
        </aside>

        <div className="min-w-0 lg:rounded-xl lg:border lg:border-[#E4E9F4] lg:p-8">
          <RichText
            article
            content={story.content}
            className="break-words text-[15px] leading-relaxed text-gray-700 sm:text-base sm:leading-relaxed"
          />
        </div>

        <aside className="order-3 flex flex-col gap-6 self-start lg:order-none lg:col-start-2 xl:sticky xl:top-28 xl:col-start-3 xl:row-start-1">
          <ArticleSummary points={story.summaryPoints} />
          <RelatedArticles stories={related} />
        </aside>
      </div>
    </article>
  );
}
