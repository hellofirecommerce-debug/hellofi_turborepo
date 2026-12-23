// lib/data/story.data.ts — server-side fetches for the Stories pages
import { cache } from "react";
import type { DocumentNode } from "graphql";
import {
  GET_STORIES,
  GET_STORIES_VERSION,
  GET_STORY_BY_SLUG,
  GET_STORY_CATEGORIES,
} from "../graphql/queries/story.queries";
import type {
  StoriesInput,
  StoriesResponse,
  StoryCategory,
  StoryDetail,
} from "../types/story.types";

const GRAPHQL_ENDPOINT = process.env.NEXT_PUBLIC_BACKEND_URL!;
const ONE_DAY = 24 * 60 * 60;
const ONE_MINUTE = 60;

/** throws when the backend can't answer, so "failed" is never shown as "empty" */
async function request<T>(
  query: DocumentNode,
  variables: Record<string, unknown>,
  { revalidate, version = "" }: { revalidate: number; version?: string },
): Promise<T> {
  // the version is part of the address, so it is part of Next's cache key too
  const url = version ? `${GRAPHQL_ENDPOINT}?v=${version}` : GRAPHQL_ENDPOINT;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query: query.loc?.source.body, variables }),
    ...(revalidate
      ? { next: { revalidate } }
      : { cache: "no-store" as const }),
  });
  if (!res.ok) throw new Error(`Stories request failed: HTTP ${res.status}`);
  const json: { data?: T; errors?: { message: string }[] } = await res.json();
  if (json.errors?.length || !json.data) {
    throw new Error(`Stories request failed: ${json.errors?.[0]?.message}`);
  }
  return json.data;
}

/**
 * Changes when a story or category changes. Stories are cached for a day, but
 * under this version, so an edit in the admin panel still shows in a minute.
 */
const getVersion = cache(async (): Promise<string> => {
  const data = await request<{ getStoriesVersion: string }>(
    GET_STORIES_VERSION,
    {},
    { revalidate: ONE_MINUTE },
  );
  return data.getStoriesVersion;
});

const cachedForADay = async <T>(
  query: DocumentNode,
  variables: Record<string, unknown> = {},
) =>
  request<T>(query, variables, {
    revalidate: ONE_DAY,
    version: await getVersion(),
  });

export async function getStoryCategories(): Promise<StoryCategory[]> {
  try {
    const data = await cachedForADay<{ getStoryCategories: StoryCategory[] }>(
      GET_STORY_CATEGORIES,
    );
    return data.getStoryCategories;
  } catch (error) {
    console.error(error);
    return [];
  }
}

/** null = could not be loaded */
export async function getStories(
  input: StoriesInput,
): Promise<StoriesResponse | null> {
  try {
    type Data = { getStories: StoriesResponse };
    // searches can be anything → never cached
    const data = input.search
      ? await request<Data>(GET_STORIES, { input }, { revalidate: 0 })
      : await cachedForADay<Data>(GET_STORIES, { input });
    return data.getStories;
  } catch (error) {
    console.error(error);
    return null;
  }
}

/** null = no such story; one request for the page and its metadata */
export const getStoryBySlug = cache(
  async (slug: string): Promise<StoryDetail | null> => {
    const data = await cachedForADay<{ getStoryBySlug: StoryDetail | null }>(
      GET_STORY_BY_SLUG,
      { slug },
    );
    return data.getStoryBySlug;
  },
);
