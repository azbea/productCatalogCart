const WORD_OVERRIDES: Record<string, string> = {
  mens: "Men's",
  womens: "Women's",
  tv: "TV",
};

/**
 * Prettifies a DummyJSON category slug (e.g. "mens-shirts" -> "Men's Shirts").
 */
export function formatCategoryLabel(slug: string): string {
  const trimmed = slug.trim();
  if (!trimmed) return "Uncategorized";

  return trimmed
    .split("-")
    .filter(Boolean)
    .map((part) => {
      const lower = part.toLowerCase();
      if (WORD_OVERRIDES[lower]) return WORD_OVERRIDES[lower];
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(" ");
}
