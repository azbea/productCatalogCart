import {
  AlertCircle,
  PackageOpen,
  RefreshCw,
  RotateCcw,
  SearchX,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div
      aria-busy="true"
      aria-label="Loading products"
      className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="flex h-full flex-col rounded-[var(--radius-card)] border border-line bg-surface p-3.5 shadow-[var(--shadow-sm)] sm:p-4"
        >
          <Skeleton
            radius="control"
            className="aspect-[4/3] w-full rounded-[calc(var(--radius-card)-6px)]"
          />

          <div className="mt-3.5 flex items-center justify-between gap-2">
            <Skeleton radius="sm" className="h-3.5 w-20" />
            <Skeleton radius="sm" className="h-3.5 w-10" />
          </div>

          <div className="mt-2 space-y-1.5">
            <Skeleton radius="sm" className="h-4 w-11/12" />
            <Skeleton radius="sm" className="h-4 w-2/3" />
          </div>

          <div className="mt-auto flex flex-col gap-3 pt-4">
            <div className="flex items-center justify-between gap-2">
              <Skeleton radius="sm" className="h-5 w-16" />
              <Skeleton radius="sm" className="h-3.5 w-14" />
            </div>
            <Skeleton radius="control" className="h-11 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function CatalogErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div
      role="alert"
      className="mx-auto flex max-w-lg flex-col items-center rounded-[var(--radius-panel)] border border-line bg-surface px-6 py-12 text-center shadow-[var(--shadow-sm)] sm:px-10"
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-danger-soft text-danger">
        <AlertCircle aria-hidden="true" className="h-6 w-6" />
      </div>
      <h2 className="mt-4 font-display text-3xl text-ink">
        Unable to load catalog
      </h2>
      <p className="mt-2 max-w-[38ch] text-sm text-ink-muted">{message}</p>
      <Button
        variant="primary"
        pill
        onClick={onRetry}
        className="mt-6"
      >
        <RefreshCw aria-hidden="true" className="h-4 w-4" />
        <span>Try again</span>
      </Button>
    </div>
  );
}

export function CatalogEmptyApiState({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center rounded-[var(--radius-panel)] border border-line bg-surface px-6 py-12 text-center shadow-[var(--shadow-sm)] sm:px-10">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-surface-2 text-ink-muted">
        <PackageOpen aria-hidden="true" className="h-6 w-6" />
      </div>
      <h2 className="mt-4 font-display text-3xl text-ink">
        Catalog is currently empty
      </h2>
      <p className="mt-2 max-w-[38ch] text-sm text-ink-muted">
        No products were returned by the catalog service right now.
      </p>
      <Button
        variant="secondary"
        pill
        onClick={onRetry}
        className="mt-6"
      >
        <RefreshCw aria-hidden="true" className="h-4 w-4" />
        <span>Refresh catalog</span>
      </Button>
    </div>
  );
}

export function CatalogNoResultsState({
  query,
  categoryLabel,
  onClearQuery,
  onResetAll,
}: {
  query: string;
  categoryLabel: string | null;
  onClearQuery: () => void;
  onResetAll: () => void;
}) {
  const trimmed = query.trim();

  return (
    <div className="mx-auto flex max-w-lg flex-col items-center rounded-[var(--radius-panel)] border border-line bg-surface px-6 py-12 text-center shadow-[var(--shadow-sm)] sm:px-10">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-surface-2 text-ink-muted">
        <SearchX aria-hidden="true" className="h-6 w-6" />
      </div>
      <h2 className="mt-4 font-display text-3xl text-ink">
        No matching products
      </h2>
      <p className="mt-2 max-w-[38ch] text-sm text-ink-muted">
        {trimmed && categoryLabel
          ? `Nothing matched “${trimmed}” in ${categoryLabel}.`
          : trimmed
            ? `No product titles matched “${trimmed}”.`
            : categoryLabel
              ? `No products were found in ${categoryLabel}.`
              : "No products matched your current filters."}
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {trimmed && (
          <Button variant="primary" pill onClick={onClearQuery}>
            Clear search
          </Button>
        )}
        <Button
          variant={trimmed ? "secondary" : "primary"}
          pill
          onClick={onResetAll}
        >
          <RotateCcw aria-hidden="true" className="h-4 w-4" />
          <span>Reset filters</span>
        </Button>
      </div>
    </div>
  );
}
