import type { CartItem } from "@/lib/cart/reducer";
import type { Product } from "@/types/product";

export const CART_STORAGE_KEY = "snr-cart";
export const CART_STORAGE_VERSION = 1;

export interface StoredCartPayload {
  version: typeof CART_STORAGE_VERSION;
  items: CartItem[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Validates and parses a raw serialized cart string.
 * Rejects wrong shapes/versions, skips invalid entries, and merges duplicate productIds.
 */
export function parseStoredCart(raw: string | null | undefined): CartItem[] {
  if (typeof raw !== "string" || raw.trim().length === 0) {
    return [];
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }

  if (!isRecord(parsed) || parsed.version !== CART_STORAGE_VERSION) {
    return [];
  }

  if (!Array.isArray(parsed.items)) {
    return [];
  }

  const merged = new Map<number, number>();

  for (const entry of parsed.items) {
    if (!isRecord(entry)) continue;

    const { productId, quantity } = entry;
    if (
      typeof productId !== "number" ||
      !Number.isInteger(productId) ||
      productId <= 0
    ) {
      continue;
    }

    if (
      typeof quantity !== "number" ||
      !Number.isInteger(quantity) ||
      quantity <= 0
    ) {
      continue;
    }

    merged.set(productId, (merged.get(productId) ?? 0) + quantity);
  }

  return Array.from(merged, ([productId, quantity]) => ({
    productId,
    quantity,
  }));
}

/**
 * Serializes cart items into the versioned storage envelope.
 */
export function serializeCart(items: readonly CartItem[]): string {
  const payload: StoredCartPayload = {
    version: CART_STORAGE_VERSION,
    items: items
      .filter(
        (item) =>
          Number.isInteger(item.productId) &&
          item.productId > 0 &&
          Number.isInteger(item.quantity) &&
          item.quantity > 0,
      )
      .map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
      })),
  };

  return JSON.stringify(payload);
}

/**
 * Reconciles persisted cart items against the loaded catalog:
 * drops unknown/out-of-stock productIds and clamps quantities to available stock.
 */
export function reconcileCartWithCatalog(
  items: readonly CartItem[],
  productById: ReadonlyMap<number, Product>,
): CartItem[] {
  const reconciled: CartItem[] = [];

  for (const item of items) {
    const product = productById.get(item.productId);
    if (!product || product.stock <= 0) continue;

    const clampedQty = Math.min(Math.max(1, item.quantity), product.stock);
    reconciled.push({
      productId: item.productId,
      quantity: clampedQty,
    });
  }

  return reconciled;
}

export function readCartFromStorage(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    return parseStoredCart(window.localStorage.getItem(CART_STORAGE_KEY));
  } catch {
    return [];
  }
}

export function writeCartToStorage(items: readonly CartItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, serializeCart(items));
  } catch {
    // Ignore storage quota or disabled-storage errors; cart continues in memory.
  }
}
