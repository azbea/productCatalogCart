import { afterEach, describe, expect, it, vi } from "vitest";
import {
  fetchProducts,
  normalizeProduct,
  parseProductsResponse,
  ProductsApiError,
} from "@/lib/api/products";

describe("normalizeProduct", () => {
  it("normalizes a full product DTO and converts decimal price to integer cents", () => {
    const product = normalizeProduct({
      id: 8,
      title: "Dior J'adore",
      price: 89.99,
      category: "fragrances",
      brand: "Dior",
      rating: 3.31,
      stock: 91,
      availabilityStatus: "In Stock",
      discountPercentage: 17.44,
      description: "Floral bouquet.",
      thumbnail:
        "https://cdn.dummyjson.com/product-images/fragrances/dior-j'adore/thumbnail.webp",
      images: [
        "https://cdn.dummyjson.com/product-images/fragrances/dior-j'adore/1.webp",
        "",
      ],
    });

    expect(product).toEqual({
      id: 8,
      title: "Dior J'adore",
      priceCents: 8999,
      category: "fragrances",
      categoryLabel: "Fragrances",
      brand: "Dior",
      rating: 3.31,
      stock: 91,
      availabilityStatus: "In Stock",
      discountPercentage: 17.44,
      description: "Floral bouquet.",
      thumbnail:
        "https://cdn.dummyjson.com/product-images/fragrances/dior-j'adore/thumbnail.webp",
      images: [
        "https://cdn.dummyjson.com/product-images/fragrances/dior-j'adore/1.webp",
      ],
    });
  });

  it("handles missing optional brand and falls back to thumbnail when images is empty", () => {
    const product = normalizeProduct({
      id: 16,
      title: "Apple",
      price: 1.99,
      category: "groceries",
      thumbnail: "https://cdn.dummyjson.com/product-images/groceries/apple/thumbnail.webp",
      images: [],
      stock: 9,
      rating: 4.1,
    });

    expect(product).not.toBeNull();
    expect(product?.brand).toBeUndefined();
    expect(product?.images).toEqual([
      "https://cdn.dummyjson.com/product-images/groceries/apple/thumbnail.webp",
    ]);
    expect(product?.priceCents).toBe(199);
  });

  it("rejects malformed entries lacking valid id, title, or price", () => {
    expect(normalizeProduct(null)).toBeNull();
    expect(normalizeProduct({ id: 0, title: "Bad", price: 10 })).toBeNull();
    expect(normalizeProduct({ id: 1, title: "   ", price: 10 })).toBeNull();
    expect(normalizeProduct({ id: 1, title: "Bad", price: -5 })).toBeNull();
  });
});

describe("parseProductsResponse", () => {
  it("supports an empty products array", () => {
    expect(parseProductsResponse({ products: [], total: 0 })).toEqual([]);
  });

  it("throws typed payload error when products array is missing", () => {
    expect(() => parseProductsResponse({ total: 10 })).toThrowError(
      ProductsApiError,
    );
    expect(() => parseProductsResponse("invalid")).toThrowError(
      ProductsApiError,
    );
  });
});

describe("fetchProducts", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns normalized products on HTTP 200", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            products: [
              {
                id: 1,
                title: "Essence Mascara",
                price: 9.99,
                category: "beauty",
                stock: 5,
                rating: 4.9,
                thumbnail: "https://cdn.dummyjson.com/1.webp",
              },
            ],
            total: 1,
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      ),
    );

    const products = await fetchProducts();
    expect(products).toHaveLength(1);
    expect(products[0].priceCents).toBe(999);
  });

  it("throws http error on non-OK status", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response("Server error", { status: 503 })),
    );

    await expect(fetchProducts()).rejects.toMatchObject({
      name: "ProductsApiError",
      kind: "http",
      status: 503,
    });
  });

  it("throws network error when fetch rejects", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new TypeError("Failed to fetch")),
    );

    await expect(fetchProducts()).rejects.toMatchObject({
      name: "ProductsApiError",
      kind: "network",
    });
  });

  it("rethrows AbortError without wrapping", async () => {
    const abortError = new DOMException("Aborted", "AbortError");
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(abortError));

    await expect(fetchProducts()).rejects.toBe(abortError);
  });
});
