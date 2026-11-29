// components/ui/PageBreadcrumb.tsx
// The storefront's breadcrumb: @repo/ui <Breadcrumb> with HelloFi styling.
// Pass the full trail including "Home" as the first item.
import { Breadcrumb, Reveal, type BreadcrumbItem } from "@repo/ui";
import { ChevronRight } from "lucide-react";

interface Props {
  items: BreadcrumbItem[];
  /** fade/slide in on mount (sell flow) */
  animate?: boolean;
  className?: string;
}

export function PageBreadcrumb({ items, animate = false, className = "" }: Props) {
  const trail = (
    <Breadcrumb
      items={items}
      showHome={false}
      scrollable
      className={`text-xs sm:text-sm ${className}`}
      classNames={{
        item: "hover:text-sell-blue",
        current: "font-semibold text-gray-900",
        separator: "text-gray-300",
      }}
      separator={<ChevronRight size={12} />}
    />
  );

  return animate ? (
    <Reveal y={-6} className="w-full">
      {trail}
    </Reveal>
  ) : (
    trail
  );
}
