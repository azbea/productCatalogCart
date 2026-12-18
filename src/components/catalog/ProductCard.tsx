"use client";

import { Check, ShoppingBag, Star } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { SafeImage } from "@/components/ui/SafeImage";
import { formatCents } from "@/lib/format/money";
import type { Product } from "@/types/product";

export interface ProductCardProps {
  product: Product;
  quantityInCart?: number;
  onAddToCart: (product: Product) => void;
  priority?: boolean;
}

export function ProductCard({
  product,
  quantityInCart = 0,
  onAddToCart,
  priority = false,
}: ProductCardProps) {
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (!justAdded) return;
    const timer = window.setTimeout(() => setJustAdded(false), 1400);
    return () => window.clearTimeout(timer);
  }, [justAdded]);

  const outOfStock = product.stock <= 0;
  const atStockCap = !outOfStock && quantityInCart >= product.stock;

  const handleAdd = () => {
    if (outOfStock || atStockCap) return;
    onAddToCart(product);
    setJustAdded(true);
  };

  const isLowStock = product.stock > 0 && product.stock <= 5;
  const discountBadge =
    !isLowStock &&
    typeof product.discountPercentage === "number" &&
    product.discountPercentage >= 10
      ? `−${Math.round(product.discountPercentage)}%`
      : null;

  return (
    <motion.article
      layout="position"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="group flex h-full flex-col rounded-[var(--radius-card)] border border-line bg-surface p-3.5 shadow-[var(--shadow-sm)] transition-all duration-200 sm:p-4 [@media(hover:hover)]:hover:-translate-y-0.5 [@media(hover:hover)]:hover:shadow-[var(--shadow-md)]"
    >
      <div className="relative overflow-hidden rounded-[calc(var(--radius-card)-6px)] bg-surface-2">
        <SafeImage
          src={product.thumbnail}
          alt={product.title}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          priority={priority}
          aspectClassName="aspect-[4/3]"
          paddingClassName="p-4 sm:p-5"
          imgClassName="transition-transform duration-300 [@media(hover:hover)]:group-hover:scale-[1.04]"
        />

        {isLowStock && (
          <Badge variant="danger" className="absolute left-2.5 top-2.5">
            Only {product.stock} left
          </Badge>
        )}

        {discountBadge && (
          <Badge variant="accent" className="absolute left-2.5 top-2.5">
            {discountBadge}
          </Badge>
        )}
      </div>

      <div className="mt-3.5 flex items-center justify-between gap-2">
        <span className="text-micro truncate text-ink-muted">
          {product.categoryLabel}
        </span>

        <span
          aria-label={`Rated ${product.rating.toFixed(1)} out of 5`}
          className="inline-flex shrink-0 items-center gap-1 text-xs font-medium tabular-nums text-ink-muted"
        >
          <Star
            aria-hidden="true"
            className="h-3.5 w-3.5 fill-current text-accent"
          />
          {product.rating.toFixed(1)}
        </span>
      </div>

      <h2 className="mt-1.5 line-clamp-2 min-h-[2.6rem] text-[0.9375rem] font-medium leading-snug text-ink">
        {product.title}
      </h2>

      <div className="mt-auto flex flex-col gap-3 pt-3">
        <div className="flex items-baseline justify-between gap-2">
          <p className="text-base font-semibold tabular-nums text-ink">
            {formatCents(product.priceCents)}
          </p>
          {product.brand && (
            <span className="truncate text-xs text-ink-muted">
              {product.brand}
            </span>
          )}
        </div>

        <Button
          variant={justAdded ? "secondary" : "primary"}
          size="md"
          fullWidth
          disabled={outOfStock || (atStockCap && !justAdded)}
          onClick={handleAdd}
          aria-label={
            justAdded
              ? `${product.title} added to bag`
              : atStockCap
                ? `Maximum stock (${product.stock}) for ${product.title} already in bag`
                : `Add ${product.title} to bag`
          }
        >
          {justAdded ? (
            <>
              <Check aria-hidden="true" className="h-4 w-4 text-accent" />
              <span>Added</span>
            </>
          ) : outOfStock ? (
            <span>Out of stock</span>
          ) : atStockCap ? (
            <span>Max in bag ({product.stock})</span>
          ) : (
            <>
              <ShoppingBag aria-hidden="true" className="h-4 w-4" />
              <span>Add to cart</span>
            </>
          )}
        </Button>
      </div>
    </motion.article>
  );
}
