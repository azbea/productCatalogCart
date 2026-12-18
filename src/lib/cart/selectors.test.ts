import { describe, expect, it } from "vitest";
import { cartReducer, INITIAL_CART_STATE } from "@/lib/cart/reducer";
import {
  selectCartLines,
  selectCartSubtotalCents,
  selectCartUnitCount,
  selectItemQuantity,
} from "@/lib/cart/selectors";
import { formatCents, toCents } from "@/lib/format/money";
import type { Product } from "@/types/product";

function makeProduct(
  id: number,
  priceDollars: number,
  stock: number,
  title = `Product ${id}`,
): Product {
  return {
    id,
    title,
    priceCents: toCents(priceDollars),
    category: "beauty",
    categoryLabel: "Beauty",
    thumbnail: "https://cdn.dummyjson.com/thumb.webp",
    images: ["https://cdn.dummyjson.com/1.webp"],
    description: "Description",
    rating: 4.5,
    stock,
    availabilityStatus: stock > 0 ? "In Stock" : "Out of Stock",
  };
}

describe("cartReducer", () => {
  it("adds new items and increments existing items up to stock cap", () => {
    let state = cartReducer(INITIAL_CART_STATE, {
      type: "ADD",
      productId: 1,
      maxStock: 3,
    });
    expect(state.items).toEqual([{ productId: 1, quantity: 1 }]);

    state = cartReducer(state, { type: "ADD", productId: 1, maxStock: 3 });
    state = cartReducer(state, { type: "ADD", productId: 1, maxStock: 3 });
    state = cartReducer(state, { type: "ADD", productId: 1, maxStock: 3 });

    expect(state.items).toEqual([{ productId: 1, quantity: 3 }]);
  });

  it("ignores adding zero-stock items", () => {
    const state = cartReducer(INITIAL_CART_STATE, {
      type: "ADD",
      productId: 9,
      maxStock: 0,
    });
    expect(state.items).toEqual([]);
  });

  it("respects maxStock on INCREMENT", () => {
    let state = cartReducer(INITIAL_CART_STATE, {
      type: "ADD",
      productId: 2,
      maxStock: 2,
    });
    state = cartReducer(state, { type: "INCREMENT", productId: 2, maxStock: 2 });
    expect(state.items).toEqual([{ productId: 2, quantity: 2 }]);

    const capped = cartReducer(state, {
      type: "INCREMENT",
      productId: 2,
      maxStock: 2,
    });
    expect(capped).toBe(state);
  });

  it("decrements quantity and removes line when decrementing from 1", () => {
    let state = cartReducer(INITIAL_CART_STATE, {
      type: "ADD",
      productId: 5,
      maxStock: 5,
      amount: 2,
    });
    state = cartReducer(state, { type: "DECREMENT", productId: 5 });
    expect(state.items).toEqual([{ productId: 5, quantity: 1 }]);

    state = cartReducer(state, { type: "DECREMENT", productId: 5 });
    expect(state.items).toEqual([]);
  });

  it("removes a specific line and clears all lines", () => {
    let state = cartReducer(INITIAL_CART_STATE, {
      type: "ADD",
      productId: 1,
      maxStock: 10,
    });
    state = cartReducer(state, {
      type: "ADD",
      productId: 2,
      maxStock: 10,
    });

    state = cartReducer(state, { type: "REMOVE", productId: 1 });
    expect(state.items).toEqual([{ productId: 2, quantity: 1 }]);

    state = cartReducer(state, { type: "CLEAR" });
    expect(state.items).toEqual([]);
  });
});

describe("cart selectors & integer-cent math", () => {
  it("computes exact totals for floating-point-prone prices across multiple items", () => {
    const p1 = makeProduct(1, 9.99, 5, "Mascara");
    const p2 = makeProduct(2, 19.99, 4, "Palette");
    const p3 = makeProduct(3, 14.99, 4, "Lipstick");
    const map = new Map<number, Product>([
      [p1.id, p1],
      [p2.id, p2],
      [p3.id, p3],
    ]);

    let state = cartReducer(INITIAL_CART_STATE, {
      type: "ADD",
      productId: 1,
      maxStock: p1.stock,
      amount: 3,
    });
    state = cartReducer(state, {
      type: "ADD",
      productId: 2,
      maxStock: p2.stock,
    });
    state = cartReducer(state, {
      type: "ADD",
      productId: 3,
      maxStock: p3.stock,
    });

    const lines = selectCartLines(state.items, map);
    expect(lines).toHaveLength(3);
    expect(selectCartUnitCount(state.items)).toBe(5);
    expect(selectItemQuantity(state.items, 1)).toBe(3);

    // 3 * 999 + 1999 + 1499 = 2997 + 3498 = 6495 cents ($64.95)
    const subtotalCents = selectCartSubtotalCents(lines);
    expect(subtotalCents).toBe(6495);
    expect(formatCents(subtotalCents)).toBe("$64.95");
  });
});
