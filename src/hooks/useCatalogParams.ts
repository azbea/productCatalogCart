"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import type { SortOption } from "@/components/catalog/SortSelect";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { parseSortOption } from "@/lib/catalog/selectors";

function buildQueryString(
  current: string,
  updates: { q?: string; category?: string; sort?: SortOption },
): string {
  const params = new URLSearchParams(current);

  if (updates.q !== undefined) {
    const trimmed = updates.q.trim();
    if (trimmed) {
      params.set("q", trimmed);
    } else {
      params.delete("q");
    }
  }

  if (updates.category !== undefined) {
    if (updates.category && updates.category !== "all") {
      params.set("category", updates.category);
    } else {
      params.delete("category");
    }
  }

  if (updates.sort !== undefined) {
    if (updates.sort !== "featured") {
      params.set("sort", updates.sort);
    } else {
      params.delete("sort");
    }
  }

  return params.toString();
}

export function useCatalogParams() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const urlQuery = searchParams.get("q") ?? "";
  const category = searchParams.get("category") ?? "all";
  const sort = parseSortOption(searchParams.get("sort"));

  const [inputQuery, setInputQuery] = useState(urlQuery);
  const debouncedQuery = useDebouncedValue(inputQuery, 300);

  const currentParamString = searchParams.toString();

  useEffect(() => {
    const nextString = buildQueryString(currentParamString, {
      q: debouncedQuery,
    });
    if (nextString === currentParamString) return;

    const target = nextString ? `${pathname}?${nextString}` : pathname;
    router.replace(target, { scroll: false });
  }, [currentParamString, debouncedQuery, pathname, router]);

  const setCategory = useCallback(
    (nextCategory: string) => {
      const nextString = buildQueryString(currentParamString, {
        category: nextCategory,
      });
      if (nextString === currentParamString) return;
      const target = nextString ? `${pathname}?${nextString}` : pathname;
      router.replace(target, { scroll: false });
    },
    [currentParamString, pathname, router],
  );

  const setSort = useCallback(
    (nextSort: SortOption) => {
      const nextString = buildQueryString(currentParamString, {
        sort: nextSort,
      });
      if (nextString === currentParamString) return;
      const target = nextString ? `${pathname}?${nextString}` : pathname;
      router.replace(target, { scroll: false });
    },
    [currentParamString, pathname, router],
  );

  const clearQuery = useCallback(() => {
    setInputQuery("");
  }, []);

  const resetFilters = useCallback(() => {
    setInputQuery("");
    if (currentParamString) {
      router.replace(pathname, { scroll: false });
    }
  }, [currentParamString, pathname, router]);

  return {
    inputQuery,
    debouncedQuery,
    category,
    sort,
    setInputQuery,
    setCategory,
    setSort,
    clearQuery,
    resetFilters,
  };
}
