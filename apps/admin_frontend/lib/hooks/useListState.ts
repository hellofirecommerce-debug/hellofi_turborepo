"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

// ── Which page did we come from? ──
// `current` / `previous` live as long as the tab isn't reloaded; the last path is
// also kept in sessionStorage so a browser refresh is seen as "same page".
const LAST_PATH_KEY = "last-path";
let current: string | null = null;
let previous: string | null = null;

const read = (key: string) => {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null; // storage blocked
  }
};
const write = (key: string, value: string) => {
  try {
    sessionStorage.setItem(key, value);
  } catch {
    // ignore
  }
};

/** Call once, in the dashboard layout: remembers the page before this one. */
export function useTrackPath() {
  const pathname = usePathname();
  useEffect(() => {
    if (current === pathname) return;
    previous = current ?? read(LAST_PATH_KEY);
    current = pathname;
    write(LAST_PATH_KEY, pathname);
  }, [pathname]);
}

/** `/list/edit/<id>…` or `/list/<id>/edit` — but not the edit page of another list below it */
function isEditPageOf(listPath: string, path: string) {
  if (!path.startsWith(`${listPath}/`)) return false;
  const rest = path.slice(listPath.length + 1).split("/");
  return rest[0] === "edit" || (rest.length === 2 && rest[1] === "edit");
}

/**
 * useState for the filters / page number of a list.
 * The value is kept only when the user comes back from an edit page of this list
 * (or refreshes the list). Coming from any other page starts with `initial`.
 */
export function useListState<T>(name: string, initial: T) {
  const pathname = usePathname();
  const key = `list:${pathname}:${name}`;

  const [value, setValue] = useState<T>(() => {
    if (typeof window === "undefined") return initial;
    const from =
      current === pathname ? previous : (current ?? read(LAST_PATH_KEY));
    if (!from || (from !== pathname && !isEditPageOf(pathname, from)))
      return initial;
    try {
      const saved = read(key);
      return saved ? (JSON.parse(saved) as T) : initial;
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    write(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue] as const;
}
