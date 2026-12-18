import { describe, expect, it } from "vitest";
import {
  CART_STORAGE_VERSION,
  parseStoredCart,
  reconcileCartWithCatalog,
  serializeCart,
} from "@/lib/cart/storage";
import type { Product } from "@/types/product";

function makeProduct(id: number, stock: number): Product {
  return {
    id,
    title: `Product ${id}`,
    priceCents: 1000,
    category: "beauty",
    categoryLabel: "Beauty",
    thumbnail: "https://cdn.dummyjson.com/thumb.webp",
    images: ["https://cdn.dummyjson.com/1.webp"],
    description: "Sample",
    rating: 4.5,
    stock,
    availabilityStatus: stock > 0 ? "In Stock" : "Out of Stock",
  };
}

describe("parseStoredCart", () => {
  it("parses valid version 1 payloads", () => {
    const raw = JSON.stringify({
      version: CART_STORAGE_VERSION,
      items: [
        { productId: 1, quantity: 2 },
        { productId: 8, quantity: 1 },
      ],
    });

    expect(parseStoredCart(raw)).toEqual([
      { productId: 1, quantity: 2 },
      { productId: 8, quantity: 1 },
    ]);
  });

  it("returns empty array for null, empty, or corrupted JSON", () => {
    expect(parseStoredCart(null)).toEqual([]);
    expect(parseStoredCart("")).toEqual([]);
    expect(parseStoredCart("{not valid json")).toEqual([]);
    expect(parseStoredCart("[]")).toEqual([]);
  });

  it("rejects wrong schema versions or invalid items containers", () => {
    expect(
      parseStoredCart(
        JSON.stringify({ version: 2, items: [{ productId: 1, quantity: 1 }] }),
      ),
    ).toEqual([]);

    expect(
      parseStoredCart(
        JSON.stringify({ version: 1, items: { productId: 1, quantity: 1 } }),
      ),
    ).toEqual([]);
  });

  it("filters out bad entries and merges duplicate productIds", () => {
    const raw = JSON.stringify({
      version: 1,
      items: [
        { productId: 1, quantity: 2 },
        { productId: 1, quantity: 3 },
        { productId: 2, quantity: 0 },
        { productId: 3, quantity: -1 },
        { productId: 4, quantity: 1.5 },
        { productId: "5", quantity: 1 },
        { productId: -9, quantity: 1 },
        null,
      ],
    });

    expect(parseStoredCart(raw)).toEqual([{ productId: 1, quantity: 5 }]);
  });
});

describe("serializeCart", () => {
  it("serializes into version 1 envelope and drops invalid entries", () => {
    const serialized = serializeCart([
      { productId: 1, quantity: 2 },
      { productId: 2, quantity: 0 },
    ]);

    expect(JSON.parse(serialized)).toEqual({
      version: CART_STORAGE_VERSION,
      items: [{ productId: 1, quantity: 2 }],
    });
  });
});

describe("reconcileCartWithCatalog", () => {
  it("drops unknown or out-of-stock ids and clamps quantities to stock", () => {
    const catalog = new Map<number, Product>([
      [1, makeProduct(1, 3)],
      [2, makeProduct(2, 0)],
      [3, makeProduct(3, 10)],
    ]);

    const restored = [
      { productId: 1, quantity: 8 },
      { productId: 2, quantity: 1 },
      { productId: 3, quantity: 2 },
      { productId: 999, quantity: 4 },
    ];

    expect(reconcileCartWithCatalog(restored, catalog)).toEqual([
      { productId: 1, quantity: 3 },
      { productId: 3, quantity: 2 },
    ]);
  });
});
