"use client";
// Tab + search + page of "My Orders" and "My Sell Requests".
import { useEffect, useState } from "react";
import type { MyOrdersFilter } from "../../../../lib/types/profile.types";

const PAGE_SIZE = 5;

export function useOrderFilters() {
  const [filter, setFilter] = useState<MyOrdersFilter>("ALL");
  const [searchText, setSearchText] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  // search only once the customer stops typing
  useEffect(() => {
    const next = searchText.trim();
    if (next === search) return;
    const t = setTimeout(() => {
      setSearch(next);
      setPage(1);
    }, 400);
    return () => clearTimeout(t);
  }, [searchText, search]);

  return {
    filter,
    changeFilter: (f: MyOrdersFilter) => {
      setFilter(f);
      setPage(1);
    },
    searchText,
    setSearchText,
    setPage,
    isFiltered: filter !== "ALL" || search !== "",
    variables: { input: { filter, search, page, limit: PAGE_SIZE } },
  };
}
