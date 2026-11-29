import Link from "next/link";
import { ChevronRight } from "lucide-react";

interface Crumb {
  label: string;
  href?: string;
}

export function ProductBreadcrumb({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="scrollbar-hide overflow-x-auto">
      <ol className="flex items-center gap-1.5 whitespace-nowrap text-[11px] text-gray-500 sm:text-xs">
        {items.map((c, i) => {
          const last = i === items.length - 1;
          return (
            <li key={`${c.label}-${i}`} className="flex items-center gap-1.5">
              {c.href && !last ? (
                <Link href={c.href} className="transition hover:text-sell-blue">
                  {c.label}
                </Link>
              ) : (
                <span className={last ? "font-semibold text-gray-800" : ""} aria-current={last ? "page" : undefined}>
                  {c.label}
                </span>
              )}
              {!last && <ChevronRight size={12} className="text-gray-300" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
