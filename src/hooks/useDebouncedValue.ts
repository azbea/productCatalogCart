"use client";

import { useEffect, useState } from "react";

/**
 * Debounces a changing value by `delayMs`, settling immediately on empty string
 * so clearing search or resetting filters responds without perceptible lag.
 */
export function useDebouncedValue<T>(value: T, delayMs = 300): T {
  const [debounced, setDebounced] = useState<T>(value);

  useEffect(() => {
    const isEmptyString = typeof value === "string" && value.length === 0;
    const timeout = window.setTimeout(
      () => setDebounced(value),
      isEmptyString ? 0 : delayMs,
    );

    return () => window.clearTimeout(timeout);
  }, [value, delayMs]);

  return debounced;
}
