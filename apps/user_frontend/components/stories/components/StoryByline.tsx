import type { StoryCardData } from "../../../lib/types/story.types";
import { formatDate } from "../../../lib/utlils/date";

export function StoryByline({ story }: { story: StoryCardData }) {
  return (
    <div>
      <p className="text-sm font-medium text-hf-title">
        {story.authorName || "HelloFi Team"}
      </p>
      <time dateTime={story.publishedAt} className="text-xs text-gray-500">
        {formatDate(story.publishedAt)}
      </time>
    </div>
  );
}
