"use client";

import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { RefObject } from "react";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { IconButton } from "@/components/ui/IconButton";
import { SafeImage } from "@/components/ui/SafeImage";
import { formatCents } from "@/lib/format/money";
import type { Product } from "@/types/product";

export interface CartDrawerLine {
  product: Product;
  quantity: number;
}

export interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
  lines: CartDrawerLine[];
  unitCount: number;
  subtotalCents: number;
  onIncrement: (productId: number) => void;
  onDecrement: (productId: number) => void;
  onRemove: (productId: number) => void;
  onClear: () => void;
}

export function CartDrawer({
  open,
  onClose,
  triggerRef,
  lines,
  unitCount,
  subtotalCents,
  onIncrement,
  onDecrement,
  onRemove,
  onClear,
}: CartDrawerProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      triggerRef={triggerRef}
      variant="drawer"
      title="Shopping bag"
      description={
        unitCount === 0
          ? "No items added yet"
          : `${unitCount} ${unitCount === 1 ? "item" : "items"} selected`
      }
      closeLabel="Close shopping bag"
    >
      <div className="flex min-h-full flex-col">
        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full border border-line bg-surface-2 text-ink-muted">
              <ShoppingBag aria-hidden="true" className="h-7 w-7 stroke-[1.5]" />
            </div>
            <div className="space-y-1">
              <p className="font-display text-2xl text-ink">Your bag is empty</p>
              <p className="max-w-[28ch] text-sm text-ink-muted">
                Add pieces from the collection to review quantities and totals here.
              </p>
            </div>
            <Button variant="primary" pill onClick={onClose} className="mt-2">
              Continue shopping
            </Button>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-line px-6">
              <AnimatePresence initial={false}>
                {lines.map(({ product, quantity }) => {
                  const atCap = quantity >= product.stock;
                  return (
                    <motion.li
                      key={product.id}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: 24 }}
                      transition={{ duration: 0.2 }}
                      className="flex gap-4 py-4"
                    >
                      <div className="w-20 shrink-0 overflow-hidden rounded-[var(--radius-control)] border border-line bg-surface-2">
                        <SafeImage
                          src={product.thumbnail}
                          alt={product.title}
                          sizes="80px"
                          aspectClassName="aspect-square"
                          paddingClassName="p-2"
                        />
                      </div>

                      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="line-clamp-2 text-sm font-medium leading-snug text-ink">
                              {product.title}
                            </p>
                            <p className="mt-0.5 text-xs tabular-nums text-ink-muted">
                              {formatCents(product.priceCents)} each
                            </p>
                          </div>

                          <IconButton
                            label={`Remove ${product.title} from bag`}
                            variant="ghost"
                            size="sm"
                            onClick={() => onRemove(product.id)}
                            className="-mr-1.5 text-ink-muted hover:text-danger"
                          >
                            <Trash2 aria-hidden="true" className="h-4 w-4" />
                          </IconButton>
                        </div>

                        <div className="flex items-center justify-between gap-3">
                          <div className="inline-flex items-center rounded-full border border-line-strong bg-bg p-0.5">
                            <button
                              type="button"
                              onClick={() => onDecrement(product.id)}
                              aria-label={
                                quantity === 1
                                  ? `Remove ${product.title}`
                                  : `Decrease quantity of ${product.title}`
                              }
                              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink transition-colors hover:bg-surface-2 cursor-pointer"
                            >
                              <Minus aria-hidden="true" className="h-3.5 w-3.5" />
                            </button>

                            <span
                              aria-live="polite"
                              className="min-w-8 text-center text-sm font-medium tabular-nums text-ink"
                            >
                              {quantity}
                            </span>

                            <button
                              type="button"
                              disabled={atCap}
                              onClick={() => onIncrement(product.id)}
                              aria-label={
                                atCap
                                  ? `Maximum stock reached for ${product.title}`
                                  : `Increase quantity of ${product.title}`
                              }
                              title={
                                atCap
                                  ? `Maximum available stock (${product.stock}) reached`
                                  : undefined
                              }
                              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink transition-colors hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                            >
                              <Plus aria-hidden="true" className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <p className="text-sm font-semibold tabular-nums text-ink">
                            {formatCents(product.priceCents * quantity)}
                          </p>
                        </div>
                      </div>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ul>

            <div className="border-t border-line bg-surface-2/60 px-6 py-5">
              <div className="flex items-baseline justify-between">
                <span className="text-sm font-medium text-ink-muted">
                  Subtotal
                </span>
                <span className="font-display text-2xl tabular-nums text-ink">
                  {formatCents(subtotalCents)}
                </span>
              </div>

              <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                <Button
                  variant="primary"
                  pill
                  fullWidth
                  onClick={onClose}
                >
                  Continue shopping
                </Button>
                <Button
                  variant="ghost"
                  pill
                  onClick={onClear}
                  className="shrink-0 text-ink-muted hover:text-danger"
                >
                  Clear bag
                </Button>
              </div>

              <p className="mt-3 text-center text-xs text-ink-muted">
                Checkout isn&apos;t part of this demo.
              </p>
            </div>
          </>
        )}
      </div>
    </Dialog>
  );
}
