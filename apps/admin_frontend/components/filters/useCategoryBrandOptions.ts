"use client";
import { useQuery } from "@apollo/client/react";
import { GET_BRANDS } from "../../lib/graphql/queries/brand.queries";
import { GET_CATEGORIES } from "../../lib/graphql/queries/category.queries";
import { toOptions } from "./FilterSelect";

interface Brand {
  id: string;
  name: string;
  brandCategories?: { categoryId: string }[];
}

/**
 * Category + brand select options for filter panels.
 * With `filterByCategory`, brands are limited to the selected category.
 */
export function useCategoryBrandOptions(
  categoryId?: string,
  { filterByCategory = true } = {},
) {
  const { data: categoriesData } = useQuery<{
    getCategories: { id: string; name: string }[];
  }>(GET_CATEGORIES, { fetchPolicy: "cache-and-network" });
  const { data: brandsData } = useQuery<{ getBrands: Brand[] }>(GET_BRANDS, {
    fetchPolicy: "cache-and-network",
  });

  const allBrands = brandsData?.getBrands ?? [];
  const brands =
    filterByCategory && categoryId
      ? allBrands.filter((b) =>
          b.brandCategories?.some((bc) => bc.categoryId === categoryId),
        )
      : allBrands;

  return {
    categoryOptions: toOptions(categoriesData?.getCategories ?? [], (c) => c.id, (c) => c.name),
    brandOptions: toOptions(brands, (b) => b.id, (b) => b.name),
  };
}
