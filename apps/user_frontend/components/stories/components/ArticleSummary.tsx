import { CircleCheck } from "lucide-react";

export function ArticleSummary({ points }: { points: string[] }) {
  if (points.length === 0) return null;
  return (
    <section className="rounded-xl border border-[#DCE3F0] bg-white p-5">
      <h2 className="font-semibold text-sell-blue">Article Summary</h2>
      <ul className="mt-4 flex flex-col gap-3">
        {points.map((point) => (
          <li key={point} className="flex gap-2.5 text-sm text-gray-600">
            <CircleCheck size={17} className="mt-0.5 shrink-0 text-success" />
            {point}
          </li>
        ))}
      </ul>
    </section>
  );
}
