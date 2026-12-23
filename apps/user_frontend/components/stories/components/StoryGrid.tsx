"use client";
import { useState } from "react";
import { useApolloClient } from "@apollo/client/react";
import { GET_STORIES } from "../../../lib/graphql/queries/story.queries";
import type {
  StoriesInput,
  StoriesResponse,
  StoryCardData,
} from "../../../lib/types/story.types";
import { StoryCard } from "./StoryCard";

const LOAD_MORE = 9;

interface Props {
  initial: StoryCardData[];
  /** how many stories come before the next page (the featured one included) */
  initialOffset: number;
  total: number;
  filter: Pick<StoriesInput, "category" | "search">;
}

export function StoryGrid({ initial, initialOffset, total, filter }: Props) {
  const client = useApolloClient();
  const [stories, setStories] = useState(initial);
  const [offset, setOffset] = useState(initialOffset);
  const [loading, setLoading] = useState(false);

  const loadMore = async () => {
    setLoading(true);
    try {
      const { data } = await client.query<{ getStories: StoriesResponse }>({
        query: GET_STORIES,
        variables: { input: { ...filter, offset, limit: LOAD_MORE } },
        fetchPolicy: "no-cache",
      });
      const next = data?.getStories.stories;
      if (!next) return; // the error toast is already shown
      // a story published meanwhile shifts the list → skip repeats
      setStories((prev) => {
        const known = new Set(prev.map((s) => s.id));
        return [...prev, ...next.filter((s) => !known.has(s.id))];
      });
      // an empty answer means there is nothing left
      setOffset(next.length ? offset + next.length : total);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {stories.map((s) => (
          <StoryCard key={s.id} story={s} />
        ))}
      </div>
      {offset < total && (
        <button
          type="button"
          onClick={loadMore}
          disabled={loading}
          className="mx-auto mt-8 block cursor-pointer rounded-lg border border-[#C9D5EC] bg-white px-6 py-2.5 text-sm font-semibold text-hf-title transition hover:border-sell-blue hover:text-sell-blue disabled:opacity-50"
        >
          {loading ? "Loading…" : "Load more stories"}
        </button>
      )}
    </>
  );
}
