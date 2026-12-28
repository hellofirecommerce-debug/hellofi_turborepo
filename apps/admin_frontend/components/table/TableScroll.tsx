"use client";
import React, { useLayoutEffect, useRef, useState } from "react";

/** the table never gets smaller than this; on tiny screens the page scrolls */
const MIN_HEIGHT = 260;

interface TableScrollProps {
  children: React.ReactNode;
  /** when this changes (e.g. the page number) the table goes back to the top */
  resetKey?: string | number;
}

/**
 * Fixed-height box around a table: the rows scroll inside it, the column
 * names stay on top and the pagination below stays on the screen.
 * The height is what is left of the screen after everything else on the page.
 */
export const TableScroll: React.FC<TableScrollProps> = ({
  children,
  resetKey,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [maxHeight, setMaxHeight] = useState<number>();

  useLayoutEffect(() => {
    const box = ref.current;
    const main = box?.closest("main");
    const content = main?.firstElementChild as HTMLElement | null | undefined;
    const screen = main?.parentElement;
    if (!box || !main || !content || !screen) return;

    const update = () => {
      const style = getComputedStyle(main);
      const others =
        main.offsetTop +
        parseFloat(style.paddingTop) +
        parseFloat(style.paddingBottom) +
        content.offsetHeight -
        box.offsetHeight;
      setMaxHeight(
        Math.max(MIN_HEIGHT, Math.floor(screen.clientHeight - others)),
      );
    };

    update();
    // filters opened, window resized, pagination shown, …
    const observer = new ResizeObserver(update);
    observer.observe(content);
    observer.observe(screen);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (ref.current) ref.current.scrollTop = 0;
  }, [resetKey]);

  return (
    <div
      ref={ref}
      className="w-full overflow-auto [&_thead]:sticky [&_thead]:top-0 [&_thead]:z-10"
      style={{ maxHeight: maxHeight ?? "calc(100vh - 320px)" }}
    >
      {children}
    </div>
  );
};
