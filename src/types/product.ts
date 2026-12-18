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
