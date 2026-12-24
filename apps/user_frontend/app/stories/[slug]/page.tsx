import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StoryDetailPage } from "../../../components/stories/pages/StoryDetailPage";
import { JsonLd } from "../../../components/seo/JsonLd";
import { getStoryBySlug } from "../../../lib/data/story.data";
import { buildMetadata } from "../../../lib/seo/buildMetadata";
import { articleData } from "../../../lib/seo/structuredData";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const story = await getStoryBySlug((await params).slug);
  if (!story) return { title: "Story not found | HelloFi" };
  const title = story.metaTitle || story.title;
  return buildMetadata({
    // many old titles already end with "| HelloFi"
    title: /hellofi\W*$/i.test(title) ? title : `${title} | HelloFi`,
    description: story.metaDescription,
    path: `/stories/${story.slug}`,
    image: story.image,
    keywords: story.keywords,
    type: "article",
    publishedTime: story.publishedAt,
    authorName: story.authorName,
  });
}

export default async function Page({ params }: Props) {
  const story = await getStoryBySlug((await params).slug);
  if (!story) notFound();
  return (
    <>
      <JsonLd data={articleData(story)} />
      <StoryDetailPage story={story} />
    </>
  );
}
