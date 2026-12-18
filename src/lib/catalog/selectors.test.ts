import { describe, expect, it } from "vitest";
import {
  deriveCategoryChips,
  parseSortOption,
  resolveCategorySlug,
  selectSearchMatches,
  selectVisible,
  sortProducts,
} from "@/lib/catalog/selectors";
import type { Product } from "@/types/product";

function makeProduct(overrides: Partial<Product> & { id: number; title: string }): Product {
  return {
    priceCents: 1000,
    category: "beauty",
    categoryLabel: "Beauty",
    thumbnail: "https://cdn.dummyjson.com/thumb.webp",
    images: ["https://cdn.dummyjson.com/1.webp"],
    description: "Sample description",
    rating: 4.5,
    stock: 10,
    availabilityStatus: "In Stock",
    ...overrides,
  };
}

const SAMPLE: Product[] = [
  makeProduct({
    id: 1,
    title: "Essence Mascara",
    priceCents: 999,
    category: "beauty",
    categoryLabel: "Beauty",
  }),
  makeProduct({
    id: 2,
    title: "Dior J'adore",
    priceCents: 8999,
    category: "fragrances",
    categoryLabel: "Fragrances",
  }),
  makeProduct({
    id: 3,
    title: "Chanel Coco Noir",
    priceCents: 8999,
    category: "fragrances",
    categoryLabel: "Fragrances",
  }),
  makeProduct({
    id: 4,
    title: "Wooden Bedside Table",
    priceCents: 29999,
    category: "furniture",
    categoryLabel: "Furniture",
  }),
];

describe("selectSearchMatches", () => {
  it("returns all products for empty or whitespace-only queries", () => {
    expect(selectSearchMatches(SAMPLE, "")).toHaveLength(4);
    expect(selectSearchMatches(SAMPLE, "   \t  ")).toHaveLength(4);
  });

  it("matches titles case-insensitively with trimmed whitespace", () => {
    const result = selectSearchMatches(SAMPLE, "  dior  ");
    expect(result.map((p) => p.id)).toEqual([2]);
  });

  it("returns empty array when nothing matches", () => {
    expect(selectSearchMatches(SAMPLE, "nonexistent")).toEqual([]);
  });
});

describe("deriveCategoryChips", () => {
  it("derives unique categories from data and updates counts from search", () => {
    const { chips, totalMatchingSearch } = deriveCategoryChips(SAMPLE, "noir");
    expect(totalMatchingSearch).toBe(1);
    expect(chips).toEqual([
      { slug: "beauty", label: "Beauty", count: 0 },
      { slug: "fragrances", label: "Fragrances", count: 1 },
      { slug: "furniture", label: "Furniture", count: 0 },
    ]);
  });
});

describe("sortProducts", () => {
  it("preserves original order for featured and breaks price ties stably", () => {
    const asc = sortProducts(SAMPLE, "price-asc");
    expect(asc.map((p) => p.id)).toEqual([1, 2, 3, 4]);

    const desc = sortProducts(SAMPLE, "price-desc");
    expect(desc.map((p) => p.id)).toEqual([4, 2, 3, 1]);
  });

  it("sorts titles alphabetically A-Z", () => {
    const alpha = sortProducts(SAMPLE, "title-asc");
    expect(alpha.map((p) => p.title)).toEqual([
      "Chanel Coco Noir",
      "Dior J'adore",
      "Essence Mascara",
      "Wooden Bedside Table",
    ]);
  });
});

describe("selectVisible", () => {
  it("combines search, category filter, and sorting", () => {
    const result = selectVisible(SAMPLE, {
      query: "o",
      category: "fragrances",
      sort: "title-asc",
    });
    expect(result.map((p) => p.title)).toEqual([
      "Chanel Coco Noir",
      "Dior J'adore",
    ]);
  });
});

describe("URL parameter validation helpers", () => {
  it("falls back safely for invalid sort and unknown category slugs", () => {
    expect(parseSortOption("invalid")).toBe("featured");
    expect(parseSortOption("price-desc")).toBe("price-desc");

    const { chips } = deriveCategoryChips(SAMPLE, "");
    expect(resolveCategorySlug("unknown-cat", chips)).toBe("all");
    expect(resolveCategorySlug("fragrances", chips)).toBe("fragrances");
  });
});
