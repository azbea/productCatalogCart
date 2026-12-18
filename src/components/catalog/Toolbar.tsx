"use client";

import type { RefObject } from "react";
import {
  CategoryChips,
  type CategoryChipItem,
} from "@/components/catalog/CategoryChips";
import { SearchField } from "@/components/catalog/SearchField";
import { SortSelect, type SortOption } from "@/components/catalog/SortSelect";

export interface ToolbarProps {
  query: string;
  onQueryChange: (value: string) => void;
  sort: SortOption;
  onSortChange: (value: SortOption) => void;
  categories: CategoryChipItem[];
  selectedCategory: string;
  onSelectCategory: (slug: string) => void;
  resultCount: number;
  totalMatchingSearch: number;
  searchInputRef?: RefObject<HTMLInputElement | null>;
  controlsDisabled?: boolean;
  statusNote?: string;
}

export function Toolbar({
  query,
  onQueryChange,
  sort,
  onSortChange,
  categories,
  selectedCategory,
  onSelectCategory,
  resultCount,
  totalMatchingSearch,
  searchInputRef,
  controlsDisabled = false,
  statusNote,
}: ToolbarProps) {
  return (
    <section
      id="catalog"
      aria-label="Catalog controls"
      className="sticky top-[68px] z-20 border-b border-line bg-bg/92 backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-[1360px] flex-col gap-3 px-4 py-4 sm:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <SearchField
            value={query}
            onChange={onQueryChange}
            inputRef={searchInputRef}
            disabled={controlsDisabled}
            placeholder={
              controlsDisabled
                ? "Search by title (activates in Stage 5)"
                : "Search products by title..."
            }
          />

          <div className="flex items-center justify-between gap-3 sm:justify-end">
            <p
              aria-live="polite"
              className="text-sm tabular-nums text-ink-muted whitespace-nowrap"
            >
              {resultCount} {resultCount === 1 ? "product" : "products"}
            </p>
            <SortSelect
              value={sort}
              onChange={onSortChange}
              disabled={controlsDisabled}
            />
          </div>
        </div>

        <CategoryChips
          categories={categories}
          selectedCategory={selectedCategory}
          totalCount={totalMatchingSearch}
          onSelect={onSelectCategory}
          disabled={controlsDisabled}
        />

        {statusNote && (
          <p className="text-xs text-ink-muted">{statusNote}</p>
        )}
      </div>
    </section>
  );
}
