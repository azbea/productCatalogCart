import { formatCategoryLabel } from "@/lib/format/category";
import { toCents } from "@/lib/format/money";
import type { DummyJsonProductDto, Product } from "@/types/product";

export const PRODUCTS_ENDPOINT = "https://dummyjson.com/products?limit=0";

export type ProductsErrorKind = "network" | "http" | "payload";

export class ProductsApiError extends Error {
  readonly kind: ProductsErrorKind;
  readonly status?: number;

  constructor(kind: ProductsErrorKind, message: string, status?: number) {
    super(message);
    this.name = "ProductsApiError";
    this.kind = kind;
    this.status = status;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function nonEmptyString(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function finiteNumber(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function normalizeImages(images: unknown, thumbnail: string): string[] {
  const valid = Array.isArray(images)
    ? images
        .map((item) => nonEmptyString(item))
        .filter((item): item is string => Boolean(item))
    : [];

  if (valid.length > 0) return valid;
  return thumbnail ? [thumbnail] : [];
}

/**
 * Normalizes a single DummyJSON DTO into a safe domain Product.
 * Returns null if required identity/title/price fields are unusable.
 */
export function normalizeProduct(raw: unknown): Product | null {
  if (!isRecord(raw)) return null;

  const dto = raw as unknown as DummyJsonProductDto;
  if (typeof dto.id !== "number" || !Number.isInteger(dto.id) || dto.id <= 0) {
    return null;
  }

  const title = nonEmptyString(dto.title);
  if (!title) return null;

  const rawPrice = dto.price;
  if (typeof rawPrice !== "number" || !Number.isFinite(rawPrice) || rawPrice < 0) {
    return null;
  }

  const category = nonEmptyString(dto.category) ?? "uncategorized";
  const thumbnail = nonEmptyString(dto.thumbnail) ?? "";
  const images = normalizeImages(dto.images, thumbnail);
  const resolvedThumbnail = thumbnail || images[0] || "";

  const stock = Math.max(0, Math.floor(finiteNumber(dto.stock, 0)));
  const rating = Math.min(5, Math.max(0, finiteNumber(dto.rating, 0)));
  const rawDiscount = dto.discountPercentage;
  const discountPercentage =
    typeof rawDiscount === "number" &&
    Number.isFinite(rawDiscount) &&
    rawDiscount > 0
      ? rawDiscount
      : undefined;

  const brand = nonEmptyString(dto.brand);
  const description =
    nonEmptyString(dto.description) ?? "No description available.";
  const availabilityStatus =
    nonEmptyString(dto.availabilityStatus) ??
    (stock === 0 ? "Out of Stock" : stock <= 5 ? "Low Stock" : "In Stock");

  return {
    id: dto.id,
    title,
    priceCents: toCents(rawPrice),
    category,
    categoryLabel: formatCategoryLabel(category),
    thumbnail: resolvedThumbnail,
    images,
    description,
    rating,
    stock,
    availabilityStatus,
    ...(discountPercentage !== undefined ? { discountPercentage } : {}),
    ...(brand !== undefined ? { brand } : {}),
  };
}

/**
 * Validates the top-level DummyJSON response shape and normalizes all valid items.
 */
export function parseProductsResponse(payload: unknown): Product[] {
  if (!isRecord(payload) || !Array.isArray(payload.products)) {
    throw new ProductsApiError(
      "payload",
      "Unexpected response format from the product catalog service.",
    );
  }

  const normalized: Product[] = [];
  for (const item of payload.products) {
    const product = normalizeProduct(item);
    if (product) {
      normalized.push(product);
    }
  }
  return normalized;
}

export async function fetchProducts(
  signal?: AbortSignal,
  endpoint: string = PRODUCTS_ENDPOINT,
): Promise<Product[]> {
  let response: Response;

  try {
    response = await fetch(endpoint, {
      signal,
      headers: { Accept: "application/json" },
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }
    throw new ProductsApiError(
      "network",
      "Unable to reach the product catalog. Check your connection and try again.",
    );
  }

  if (!response.ok) {
    throw new ProductsApiError(
      "http",
      `Catalog service responded with status ${response.status}.`,
      response.status,
    );
  }

  let json: unknown;
  try {
    json = await response.json();
  } catch {
    throw new ProductsApiError(
      "payload",
      "Catalog response could not be parsed as JSON.",
    );
  }

  return parseProductsResponse(json);
}
