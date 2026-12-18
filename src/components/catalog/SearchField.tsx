"use client";

import { Search, X } from "lucide-react";
import { useEffect, useRef, type KeyboardEvent, type RefObject } from "react";
import { cn } from "@/lib/utils/cn";
import { getPreferredScrollBehavior } from "@/lib/utils/scroll";

export interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  inputRef?: RefObject<HTMLInputElement | null>;
  disabled?: boolean;
  placeholder?: string;
}

export function SearchField({
  value,
  onChange,
  inputRef,
  disabled = false,
  placeholder = "Search products by title...",
}: SearchFieldProps) {
  const internalRef = useRef<HTMLInputElement | null>(null);
  const resolvedRef = inputRef ?? internalRef;

  useEffect(() => {
    if (disabled) return;

    const handleGlobalKeyDown = (event: globalThis.KeyboardEvent) => {
      if (
        event.key !== "/" ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey
      ) {
        return;
      }

      if (document.querySelector("dialog[open]")) return;

      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      const input = resolvedRef.current;
      if (!input) return;

      event.preventDefault();
      input.focus();
      input.scrollIntoView({
        behavior: getPreferredScrollBehavior(),
        block: "center",
      });
    };

    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
  }, [disabled, resolvedRef]);

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape" && value.length > 0) {
      event.preventDefault();
      event.stopPropagation();
      onChange("");
    }
  };

  return (
    <div className="relative flex-1">
      <label htmlFor="catalog-search" className="sr-only">
        Search products by title
      </label>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
      />
      <input
        ref={resolvedRef}
        id="catalog-search"
        type="search"
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className={cn(
          "h-11 w-full rounded-[var(--radius-control)] border border-line-strong bg-surface pl-10 pr-16 text-sm text-ink placeholder:text-ink-muted transition-colors",
          "focus:border-accent focus:outline-none",
          "[&::-webkit-search-cancel-button]:hidden",
          disabled && "cursor-not-allowed opacity-60",
        )}
      />

      <div className="absolute right-2.5 top-1/2 flex -translate-y-1/2 items-center gap-1.5">
        {value.length > 0 && !disabled ? (
          <button
            type="button"
            onClick={() => {
              onChange("");
              resolvedRef.current?.focus();
            }}
            aria-label="Clear search"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-surface-2 hover:text-ink cursor-pointer"
          >
            <X aria-hidden="true" className="h-3.5 w-3.5" />
          </button>
        ) : (
          <kbd
            aria-hidden="true"
            title="Press / to search"
            className="hidden rounded border border-line bg-surface-2 px-1.5 py-0.5 font-sans text-[11px] font-medium text-ink-muted sm:inline-block"
          >
            /
          </kbd>
        )}
      </div>
    </div>
  );
}
