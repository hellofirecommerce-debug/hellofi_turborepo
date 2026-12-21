import { ChevronLeft, ChevronRight } from "lucide-react";

interface Props {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}

const BUTTON =
  "flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#D5DEEF] bg-white text-gray-700 hover:border-sell-blue disabled:cursor-not-allowed disabled:opacity-40";

export function Pager({ page, totalPages, onChange }: Props) {
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-center gap-4 text-sm text-gray-600">
      <button
        type="button"
        aria-label="Previous page"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        className={BUTTON}
      >
        <ChevronLeft size={16} />
      </button>
      Page {page} of {totalPages}
      <button
        type="button"
        aria-label="Next page"
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
        className={BUTTON}
      >
        <ChevronRight size={16} />
      </button>
    </div>
  );
}
