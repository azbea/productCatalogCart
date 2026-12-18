"use client";

import { ProductCard } from "@/components/catalog/ProductCard";
import type { Product } from "@/types/product";

export interface ProductGridProps {
  products: Product[];
  getItemQuantity: (productId: number) => number;
  onAddToCart: (product: Product) => void;
  onOpenQuickView: (product: Product, trigger: HTMLElement) => void;
}

export function ProductGrid({
  products,
  getItemQuantity,
  onAddToCart,
  onOpenQuickView,
}: ProductGridProps) {
  return (
    <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((product, index) => (
        <ProductCard
          key={product.id}
          product={product}
          quantityInCart={getItemQuantity(product.id)}
          onAddToCart={onAddToCart}
          onOpenQuickView={onOpenQuickView}
          priority={index < 4}
        />
      ))}
    </div>
  );
}
