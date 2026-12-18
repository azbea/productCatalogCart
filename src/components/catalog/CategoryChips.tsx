"use client";

import { Chip } from "@/components/ui/Chip";

export interface CategoryChipItem {
  slug: string;
  label: string;
  count: number;
}

export interface CategoryChipsProps {
  categories: CategoryChipItem[];
  selectedCategory: string;
  totalCount: number;
  onSelect: (slug: string) => void;
  disabled?: boolean;
}

export function CategoryChips({
  categories,
  selectedCategory,
  totalCount,
  onSelect,
  disabled = false,
}: CategoryChipsProps) {
  return (
    <div id="categories" className="relative">
      <div
        role="group"
        aria-label="Filter by category"
        className="flex items-center gap-2 overflow-x-auto px-1 py-1.5 pr-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <Chip
          selected={selectedCategory === "all"}
          count={totalCount}
          disabled={disabled}
          onClick={() => onSelect("all")}
          className={disabled ? "cursor-not-allowed opacity-65" : undefined}
        >
          All
        </Chip>

        {categories.map((category) => (
          <Chip
            key={category.slug}
            selected={selectedCategory === category.slug}
            dimmed={category.count === 0}
            count={category.count}
            disabled={disabled}
            onClick={() => onSelect(category.slug)}
            className={disabled ? "cursor-not-allowed opacity-65" : undefined}
          >
            {category.label}
          </Chip>
        ))}
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-bg to-transparent"
      />
    </div>
  );
}
