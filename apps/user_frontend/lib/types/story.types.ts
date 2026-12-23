export interface StoryCategory {
  id: string;
  name: string;
  slug: string;
}

export interface StoryCardData {
  id: string;
  title: string;
  slug: string;
  image: string | null;
  readMinutes: number;
  publishedAt: string;
  authorName: string | null;
  categories: StoryCategory[];
}

export interface StoryDetail extends StoryCardData {
  authorDesignation: string | null;
  content: string;
  summaryPoints: string[];
  metaTitle: string | null;
  metaDescription: string | null;
  keywords: string[];
}

export interface StoriesResponse {
  total: number;
  stories: StoryCardData[];
}

export interface StoriesInput {
  category?: string;
  search?: string;
  offset?: number;
  limit?: number;
}
