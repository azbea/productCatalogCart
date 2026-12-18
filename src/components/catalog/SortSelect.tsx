"use client";

import { ChevronDown } from "lucide-react";
import { parseSortOption } from "@/lib/catalog/selectors";
import { cn } from "@/lib/utils/cn";

export type SortOption = "featured" | "price-asc" | "price-desc" | "title-asc";

export interface SortSelectProps {
  value: SortOption;
  onChange: (value: SortOption) => void;
  disabled?: boolean;
}

export function SortSelect({
  value,
  onChange,
  disabled = false,
}: SortSelectProps) {
  return (
    <div className="relative shrink-0">
      <label htmlFor="catalog-sort" className="sr-only">
        Sort products
      </label>
      <select
        id="catalog-sort"
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(parseSortOption(event.target.value))}
        className={cn(
          "h-11 appearance-none rounded-[var(--radius-control)] border border-line-strong bg-surface pl-3.5 pr-9 text-sm font-medium text-ink transition-colors cursor-pointer",
          "focus:border-accent focus:outline-none",
          disabled && "cursor-not-allowed opacity-60",
        )}
      >
        <option value="featured">Sort: Featured</option>
        <option value="price-asc">Price: Low to High</option>
        <option value="price-desc">Price: High to Low</option>
        <option value="title-asc">Title: A–Z</option>
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
      />
    </div>
  );
}
