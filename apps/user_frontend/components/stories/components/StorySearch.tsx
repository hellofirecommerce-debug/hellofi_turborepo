import Form from "next/form";
import { Search } from "lucide-react";

interface Props {
  search?: string;
  /** search stays inside the selected category */
  category?: string;
}

export function StorySearch({ search, category }: Props) {
  return (
    <Form action="/stories" scroll={false} className="relative w-full sm:w-64">
      {category && <input type="hidden" name="category" value={category} />}
      <button
        type="submit"
        aria-label="Search"
        className="absolute left-1 top-1/2 -translate-y-1/2 cursor-pointer p-2.5 text-gray-400 hover:text-sell-blue"
      >
        <Search size={16} />
      </button>
      <input
        type="search"
        name="search"
        // the box follows the address bar (tabs, back button)
        key={`${category}|${search}`}
        defaultValue={search}
        maxLength={60}
        placeholder="Search stories…"
        aria-label="Search stories"
        className="w-full rounded-lg border border-[#C9D5EC] bg-white py-2.5 pl-11 pr-4 text-sm outline-none focus:border-sell-blue"
      />
    </Form>
  );
}
