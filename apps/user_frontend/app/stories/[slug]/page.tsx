import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StoryDetailPage } from "../../../components/stories/pages/StoryDetailPage";
import { getStoryBySlug } from "../../../lib/data/story.data";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const story = await getStoryBySlug((await params).slug);
  if (!story) return { title: "Story not found | HelloFi" };
  const title = story.metaTitle || story.title;
  const description = story.metaDescription ?? undefined;
  return {
    // many old titles already end with "| HelloFi"
    title: /hellofi\W*$/i.test(title) ? title : `${title} | HelloFi`,
    description,
    keywords: story.keywords,
    openGraph: {
      type: "article",
      title,
      description,
      publishedTime: story.publishedAt,
      images: story.image ? [story.image] : undefined,
    },
  };
}

export default async function Page({ params }: Props) {
  const story = await getStoryBySlug((await params).slug);
  if (!story) notFound();
  return <StoryDetailPage story={story} />;
}
