"use client";
import React, { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@repo/ui";
import { useDebounce } from "use-debounce";

interface Props {
  value?: string;
  /** called after the user stops typing; "" is reported as undefined */
  onChange: (value: string | undefined) => void;
  placeholder?: string;
  delay?: number;
  className?: string;
}

/**
 * Search box with icon. Types locally and commits after `delay` ms.
 * Follows outside changes to `value` (reset, restored filters).
 */
export const SearchInput: React.FC<Props> = ({
  value,
  onChange,
  placeholder = "Search...",
  delay = 500,
  className = "",
}) => {
  const [text, setText] = useState(value ?? "");
  const [debounced] = useDebounce(text, delay);
  const committed = useRef(value ?? "");

  // parent changed the value (reset / restore) → show it
  useEffect(() => {
    if ((value ?? "") !== committed.current) {
      committed.current = value ?? "";
      setText(value ?? "");
    }
  }, [value]);

  // user stopped typing → commit
  useEffect(() => {
    if (debounced !== committed.current) {
      committed.current = debounced;
      onChange(debounced || undefined);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  return (
    <div className={`relative ${className}`}>
      <Search
        size={16}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
      />
      <Input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={placeholder}
        className="pl-9 w-full"
      />
    </div>
  );
};
