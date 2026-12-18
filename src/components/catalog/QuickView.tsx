"use client";

import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  ShoppingBag,
  Star,
  X,
} from "lucide-react";
import { useEffect, useState, type KeyboardEvent, type RefObject } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { IconButton } from "@/components/ui/IconButton";
import { SafeImage } from "@/components/ui/SafeImage";
import { formatCents } from "@/lib/format/money";
import { cn } from "@/lib/utils/cn";
import type { Product } from "@/types/product";

export interface QuickViewProps {
  product: Product | null;
  open: boolean;
  onClose: () => void;
  onOpenCart: () => void;
  triggerRef: RefObject<HTMLElement | null>;
  quantityInCart: number;
  onAddToCart: (product: Product, amount: number) => void;
}

interface QuickViewBodyProps {
  product: Product;
  onClose: () => void;
  onOpenCart: () => void;
  quantityInCart: number;
  onAddToCart: (product: Product, amount: number) => void;
}

function QuickViewBody({
  product,
  onClose,
  onOpenCart,
  quantityInCart,
  onAddToCart,
}: QuickViewBodyProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [amount, setAmount] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (!justAdded) return;
    const timer = window.setTimeout(() => setJustAdded(false), 1400);
    return () => window.clearTimeout(timer);
  }, [justAdded]);

  const galleryImages =
    product.images.length > 0
      ? product.images
      : product.thumbnail
        ? [product.thumbnail]
        : [];
  const activeIndex = Math.min(
    selectedIndex,
    Math.max(0, galleryImages.length - 1),
  );
  const activeSrc = galleryImages[activeIndex] ?? product.thumbnail;

  const remainingStock = Math.max(0, product.stock - quantityInCart);
  const clampedAmount =
    remainingStock > 0 ? Math.min(amount, remainingStock) : 0;

  const handleGalleryKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (galleryImages.length <= 1) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % galleryImages.length);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      setSelectedIndex(
        (prev) => (prev - 1 + galleryImages.length) % galleryImages.length,
      );
    }
  };

  const handleAdd = () => {
    if (remainingStock <= 0 || clampedAmount <= 0) return;
    onAddToCart(product, clampedAmount);
    setJustAdded(true);
    setAmount(1);
  };

  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;

  return (
    <div className="relative flex flex-col">
      <IconButton
        label={`Close ${product.title} quick view`}
        variant="surface"
        size="md"
        onClick={onClose}
        className="absolute right-4 top-4 z-20"
      >
        <X aria-hidden="true" className="h-5 w-5" />
      </IconButton>

      <div className="grid md:grid-cols-[1.05fr_0.95fr]">
        {/* Image Gallery */}
        <div
          onKeyDown={handleGalleryKeyDown}
          className="flex flex-col gap-3 border-b border-line bg-surface-2/50 p-5 sm:p-7 md:border-b-0 md:border-r"
        >
          <div className="relative overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface-2">
            <SafeImage
              src={activeSrc}
              alt={`${product.title}${galleryImages.length > 1 ? ` — image ${activeIndex + 1} of ${galleryImages.length}` : ""}`}
              sizes="(max-width: 768px) 92vw, 440px"
              aspectClassName="aspect-square"
              paddingClassName="p-6 sm:p-8"
            />

            {galleryImages.length > 1 && (
              <>
                <IconButton
                  label="Previous product image"
                  variant="surface"
                  size="md"
                  onClick={() =>
                    setSelectedIndex(
                      (prev) =>
                        (prev - 1 + galleryImages.length) %
                        galleryImages.length,
                    )
                  }
                  className="absolute left-3 top-1/2 -translate-y-1/2"
                >
                  <ChevronLeft aria-hidden="true" className="h-4 w-4" />
                </IconButton>

                <IconButton
                  label="Next product image"
                  variant="surface"
                  size="md"
                  onClick={() =>
                    setSelectedIndex(
                      (prev) => (prev + 1) % galleryImages.length,
                    )
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                >
                  <ChevronRight aria-hidden="true" className="h-4 w-4" />
                </IconButton>
              </>
            )}
          </div>

          {galleryImages.length > 1 && (
            <div
              role="group"
              aria-label="Product thumbnails"
              className="flex items-center gap-2.5 overflow-x-auto py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {galleryImages.map((imgSrc, index) => {
                const isSelected = index === activeIndex;
                return (
                  <button
                    key={`${imgSrc}-${index}`}
                    type="button"
                    onClick={() => setSelectedIndex(index)}
                    aria-label={`View image ${index + 1}`}
                    aria-pressed={isSelected}
                    className={cn(
                      "relative h-16 w-16 shrink-0 overflow-hidden rounded-[var(--radius-control)] border bg-surface transition-all cursor-pointer",
                      isSelected
                        ? "border-accent ring-2 ring-accent/30"
                        : "border-line opacity-75 hover:opacity-100",
                    )}
                  >
                    <SafeImage
                      src={imgSrc}
                      alt=""
                      sizes="64px"
                      aspectClassName="aspect-square"
                      paddingClassName="p-1.5"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Product Details */}
        <div className="flex flex-col justify-between p-6 sm:p-8">
          <div>
            <div className="flex flex-wrap items-center gap-2 pr-10">
              <span className="text-micro text-ink-muted">
                {product.categoryLabel}
              </span>
              {product.brand && (
                <>
                  <span aria-hidden="true" className="text-line-strong">
                    ·
                  </span>
                  <span className="text-xs font-medium text-ink-muted">
                    {product.brand}
                  </span>
                </>
              )}
            </div>

            <p
              aria-hidden="true"
              className="mt-2.5 font-display text-3xl leading-[1.08] tracking-tight text-ink sm:text-[2.15rem]"
            >
              {product.title}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <p className="font-display text-3xl tabular-nums text-ink">
                {formatCents(product.priceCents)}
              </p>

              {typeof product.discountPercentage === "number" &&
                product.discountPercentage >= 10 && (
                  <Badge variant="accent">
                    −{Math.round(product.discountPercentage)}%
                  </Badge>
                )}

              <Badge variant={isOutOfStock || isLowStock ? "danger" : "neutral"}>
                {isOutOfStock
                  ? "Out of stock"
                  : isLowStock
                    ? `Only ${product.stock} left`
                    : product.availabilityStatus}
              </Badge>
            </div>

            <div className="mt-3 flex items-center gap-1.5 text-sm text-ink-muted">
              <Star
                aria-hidden="true"
                className="h-4 w-4 fill-current text-accent"
              />
              <span className="font-medium tabular-nums text-ink">
                {product.rating.toFixed(1)}
              </span>
              <span>rating</span>
              <span aria-hidden="true" className="mx-1 text-line-strong">
                ·
              </span>
              <span className="tabular-nums">{product.stock} in stock</span>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-ink-muted sm:text-[0.9375rem]">
              {product.description}
            </p>
          </div>

          <div className="mt-8 border-t border-line pt-5">
            {quantityInCart > 0 && (
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-medium text-ink-muted">
                  {quantityInCart} in cart
                  {remainingStock > 0
                    ? ` · ${remainingStock} more available`
                    : " · maximum stock reached"}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenCart();
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-accent transition-opacity hover:opacity-80 cursor-pointer"
                >
                  <span>Go to cart</span>
                  <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            <div className="flex items-center gap-3">
              <div className="inline-flex h-12 items-center rounded-full border border-line-strong bg-bg px-0.5">
                <button
                  type="button"
                  disabled={remainingStock === 0 || clampedAmount <= 1}
                  onClick={() => setAmount((prev) => Math.max(1, prev - 1))}
                  aria-label="Decrease quantity to add"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                >
                  <Minus aria-hidden="true" className="h-3.5 w-3.5" />
                </button>

                <span
                  aria-live="polite"
                  className="min-w-8 text-center text-sm font-semibold tabular-nums text-ink"
                >
                  {clampedAmount}
                </span>

                <button
                  type="button"
                  disabled={
                    remainingStock === 0 || clampedAmount >= remainingStock
                  }
                  onClick={() =>
                    setAmount((prev) => Math.min(remainingStock, prev + 1))
                  }
                  aria-label="Increase quantity to add"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                >
                  <Plus aria-hidden="true" className="h-3.5 w-3.5" />
                </button>
              </div>

              {remainingStock === 0 && quantityInCart > 0 ? (
                <Button
                  variant="secondary"
                  size="lg"
                  pill
                  fullWidth
                  onClick={() => {
                    onClose();
                    onOpenCart();
                  }}
                >
                  <Check aria-hidden="true" className="h-4 w-4 text-accent" />
                  <span>Added · Go to cart</span>
                  <ArrowRight aria-hidden="true" className="h-4 w-4 text-ink-muted" />
                </Button>
              ) : (
                <Button
                  variant={justAdded ? "secondary" : "primary"}
                  size="lg"
                  pill
                  fullWidth
                  disabled={isOutOfStock}
                  onClick={handleAdd}
                >
                  {justAdded ? (
                    <>
                      <Check aria-hidden="true" className="h-4 w-4 text-accent" />
                      <span>Added to cart</span>
                    </>
                  ) : isOutOfStock ? (
                    <span>Out of stock</span>
                  ) : (
                    <>
                      <ShoppingBag aria-hidden="true" className="h-4 w-4" />
                      <span>
                        {clampedAmount > 1
                          ? `Add ${clampedAmount} to cart`
                          : "Add to cart"}
                      </span>
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function QuickView({
  product,
  open,
  onClose,
  onOpenCart,
  triggerRef,
  quantityInCart,
  onAddToCart,
}: QuickViewProps) {
  return (
    <Dialog
      open={open && product !== null}
      onClose={onClose}
      triggerRef={triggerRef}
      variant="modal"
      title={product?.title ?? "Product details"}
      hideHeader
      closeLabel={
        product ? `Close ${product.title} quick view` : "Close quick view"
      }
      className="h-[92dvh] sm:h-auto sm:max-h-[90dvh] sm:max-w-[880px]"
    >
      {product && (
        <QuickViewBody
          key={product.id}
          product={product}
          onClose={onClose}
          onOpenCart={onOpenCart}
          quantityInCart={quantityInCart}
          onAddToCart={onAddToCart}
        />
      )}
    </Dialog>
  );
}
