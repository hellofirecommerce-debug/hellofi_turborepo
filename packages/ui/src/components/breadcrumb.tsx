"use client";
import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import { cn } from "../lib/utils";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface BreadcrumbClassNames {
  /** the <ol> list */
  list?: string;
  /** every non-current item (link or plain text) */
  item?: string;
  /** the last / current item */
  current?: string;
  separator?: string;
}

export interface BreadcrumbProps {
  items: BreadcrumbItem[];
  /** prepend a "Home" link with an icon (admin style) */
  showHome?: boolean;
  homeHref?: string;
  className?: string;
  classNames?: BreadcrumbClassNames;
  separator?: React.ReactNode;
  /**
   * Single-line, horizontally scrollable trail for narrow screens.
   * Earlier items truncate on mobile and the list starts scrolled to the
   * current page so the last item is always visible.
   */
  scrollable?: boolean;
}

export function Breadcrumb({
  items,
  showHome = true,
  homeHref = "/",
  className,
  classNames = {},
  separator,
  scrollable = false,
}: BreadcrumbProps) {
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    if (scrollable && listRef.current) {
      listRef.current.scrollLeft = listRef.current.scrollWidth;
    }
  }, [items, scrollable]);

  const trail: (BreadcrumbItem & { isHome?: boolean })[] = showHome
    ? [{ label: "Home", href: homeHref, isHome: true }, ...items]
    : items;

  const linkClass = cn(
    "text-gray-500 transition-colors hover:text-gray-800",
    classNames.item,
  );

  return (
    <nav aria-label="Breadcrumb" className={cn("w-full text-sm", className)}>
      <ol
        ref={listRef}
        className={cn(
          "flex items-center gap-1.5",
          scrollable
            ? "flex-nowrap overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            : "flex-wrap",
          classNames.list,
        )}
      >
        {trail.map((item, index) => {
          const isLast = index === trail.length - 1;
          const truncate =
            scrollable && !isLast
              ? "max-w-[90px] truncate whitespace-nowrap sm:max-w-none"
              : scrollable
                ? "whitespace-nowrap"
                : "";

          const content = item.isHome ? (
            <span className="flex items-center gap-1">
              <Home size={14} aria-hidden />
              <span>{item.label}</span>
            </span>
          ) : (
            item.label
          );

          return (
            <li
              key={`${item.label}-${index}`}
              className={cn("flex min-w-0 items-center gap-1.5", scrollable && "shrink-0")}
            >
              {isLast || !item.href ? (
                <span
                  aria-current={isLast ? "page" : undefined}
                  title={item.label}
                  className={cn(
                    isLast ? "font-medium text-gray-900" : "text-gray-500",
                    truncate,
                    isLast ? classNames.current : classNames.item,
                  )}
                >
                  {content}
                </span>
              ) : (
                <Link
                  href={item.href}
                  title={item.label}
                  className={cn(linkClass, truncate)}
                >
                  {content}
                </Link>
              )}
              {!isLast && (
                <span
                  aria-hidden
                  className={cn("flex shrink-0 items-center text-gray-400", classNames.separator)}
                >
                  {separator ?? <ChevronRight size={14} />}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
