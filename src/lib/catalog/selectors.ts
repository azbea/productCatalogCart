import type { CategoryChipItem } from "@/components/catalog/CategoryChips";
import type { SortOption } from "@/components/catalog/SortSelect";
import type { Product } from "@/types/product";

export interface CatalogFilterInput {
  query: string;
  category: string;
  sort: SortOption;
}

const VALID_SORTS = new Set<SortOption>([
  "featured",
  "price-asc",
  "price-desc",
  "title-asc",
]);

export function parseSortOption(raw: string | null | undefined): SortOption {
  if (raw && VALID_SORTS.has(raw as SortOption)) {
    return raw as SortOption;
  }
  return "featured";
}

export function resolveCategorySlug(
  raw: string | null | undefined,
  availableCategories: readonly CategoryChipItem[],
): string {
  if (!raw || raw === "all") return "all";
  return availableCategories.some((item) => item.slug === raw) ? raw : "all";
}

/**
 * Case-insensitive title search using the trimmed query.
 */
export function selectSearchMatches(
  products: readonly Product[],
  query: string,
): Product[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return [...products];
  return products.filter((product) =>
    product.title.toLowerCase().includes(normalized),
  );
}

/**
 * Derives category chips solely from fetched products, with counts reflecting the active search query.
 */
export function deriveCategoryChips(
  products: readonly Product[],
  query: string,
): { chips: CategoryChipItem[]; totalMatchingSearch: number } {
  const searchMatches = selectSearchMatches(products, query);
  const countsBySlug = new Map<string, number>();

  for (const match of searchMatches) {
    countsBySlug.set(
      match.category,
      (countsBySlug.get(match.category) ?? 0) + 1,
    );
  }

  const chips: CategoryChipItem[] = [];
  const seen = new Set<string>();

  for (const product of products) {
    if (seen.has(product.category)) continue;
    seen.add(product.category);
    chips.push({
      slug: product.category,
      label: product.categoryLabel,
      count: countsBySlug.get(product.category) ?? 0,
    });
  }

  return {
    chips,
    totalMatchingSearch: searchMatches.length,
  };
}

/**
 * Returns a new sorted array while preserving original relative order on ties.
 */
export function sortProducts(
  products: readonly Product[],
  sort: SortOption,
): Product[] {
  if (sort === "featured") {
    return [...products];
  }

  const copy = [...products];

  switch (sort) {
    case "price-asc":
      return copy.sort((a, b) => a.priceCents - b.priceCents);
    case "price-desc":
      return copy.sort((a, b) => b.priceCents - a.priceCents);
    case "title-asc":
      return copy.sort((a, b) =>
        a.title.localeCompare(b.title, "en", { sensitivity: "base" }),
      );
  }
}

/**
 * Composes search, category filtering, and sorting into a derived visible product list.
 */
export function selectVisible(
  products: readonly Product[],
  { query, category, sort }: CatalogFilterInput,
): Product[] {
  const searchMatches = selectSearchMatches(products, query);

  const categoryFiltered =
    !category || category === "all"
      ? searchMatches
      : searchMatches.filter((product) => product.category === category);

  return sortProducts(categoryFiltered, sort);
}
