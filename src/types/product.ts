/**
 * Raw product shape returned by DummyJSON (/products?limit=0).
 * Noise fields (reviews, meta, warranty, dimensions, barcode, etc.) are omitted intentionally.
 */
export interface DummyJsonProductDto {
  id: number;
  title?: unknown;
  price?: unknown;
  category?: unknown;
  thumbnail?: unknown;
  images?: unknown;
  description?: unknown;
  rating?: unknown;
  stock?: unknown;
  availabilityStatus?: unknown;
  discountPercentage?: unknown;
  brand?: unknown;
}

export interface DummyJsonProductsResponseDto {
  products: unknown[];
  total?: unknown;
  skip?: unknown;
  limit?: unknown;
}

/**
 * Normalized domain model consumed across the storefront UI.
 */
export interface Product {
  id: number;
  title: string;
  priceCents: number;
  category: string;
  categoryLabel: string;
  thumbnail: string;
  images: string[];
  description: string;
  rating: number;
  stock: number;
  availabilityStatus: string;
  discountPercentage?: number;
  brand?: string;
}
