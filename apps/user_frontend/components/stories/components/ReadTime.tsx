import { Clock } from "lucide-react";

export function ReadTime({ minutes }: { minutes: number }) {
  return (
    <span className="flex shrink-0 items-center gap-1.5 text-xs text-gray-500">
      <Clock size={13} /> {minutes} min read
    </span>
  );
}
