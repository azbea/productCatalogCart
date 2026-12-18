"use client";

import { AlertCircle, RefreshCw, ShoppingBag } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { useState, type RefObject } from "react";
import { CartLine } from "@/components/cart/CartLine";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Skeleton } from "@/components/ui/Skeleton";
import type { CartLineModel } from "@/lib/cart/selectors";
import { formatCents } from "@/lib/format/money";

export interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
  lines: CartLineModel[];
  unitCount: number;
  subtotalCents: number;
  hydrated?: boolean;
  catalogStatus?: "loading" | "success" | "error";
  onRetryCatalog?: () => void;
  onIncrement: (productId: number, maxStock: number) => void;
  onDecrement: (productId: number) => void;
  onRemove: (productId: number) => void;
  onClear: () => void;
}

function CartDrawerSkeletonLines() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading saved bag items"
      className="divide-y divide-line px-6"
    >
      {[0, 1].map((row) => (
        <div key={row} className="flex gap-4 py-4">
          <Skeleton radius="control" className="h-20 w-20 shrink-0" />
          <div className="flex flex-1 flex-col justify-between gap-2 py-0.5">
            <div className="space-y-1.5">
              <Skeleton radius="sm" className="h-4 w-3/4" />
              <Skeleton radius="sm" className="h-3.5 w-1/3" />
            </div>
            <div className="flex items-center justify-between">
              <Skeleton radius="full" className="h-9 w-24" />
              <Skeleton radius="sm" className="h-4 w-16" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function CartDrawer({
  open,
  onClose,
  triggerRef,
  lines,
  unitCount,
  subtotalCents,
  hydrated = true,
  catalogStatus = "success",
  onRetryCatalog,
  onIncrement,
  onDecrement,
  onRemove,
  onClear,
}: CartDrawerProps) {
  const [confirmClear, setConfirmClear] = useState(false);

  const handleClose = () => {
    setConfirmClear(false);
    onClose();
  };

  const handleConfirmClear = () => {
    setConfirmClear(false);
    onClear();
  };

  const showSkeleton =
    hydrated && catalogStatus === "loading" && unitCount > 0 && lines.length === 0;
  const showCatalogError =
    hydrated && catalogStatus === "error" && unitCount > 0 && lines.length === 0;

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      triggerRef={triggerRef}
      variant="drawer"
      title="Shopping bag"
      description={
        !hydrated
          ? "Restoring saved items"
          : unitCount === 0
            ? "No items added yet"
            : `${unitCount} ${unitCount === 1 ? "item" : "items"} selected`
      }
      closeLabel="Close shopping bag"
    >
      <div className="flex min-h-full flex-col">
        <p aria-live="polite" className="sr-only">
          {!hydrated
            ? "Restoring shopping bag."
            : unitCount === 0
              ? "Shopping bag is empty."
              : catalogStatus === "success"
                ? `Shopping bag has ${unitCount} ${unitCount === 1 ? "item" : "items"}, subtotal ${formatCents(subtotalCents)}.`
                : `Shopping bag has ${unitCount} saved ${unitCount === 1 ? "item" : "items"}.`}
        </p>

        {showSkeleton ? (
          <div className="flex flex-1 flex-col justify-between">
            <CartDrawerSkeletonLines />
            <div className="border-t border-line bg-surface-2/60 px-6 py-5">
              <div className="flex items-baseline justify-between">
                <span className="text-sm font-medium text-ink-muted">
                  Subtotal
                </span>
                <Skeleton radius="sm" className="h-7 w-24" />
              </div>
              <p className="mt-3 text-center text-xs text-ink-muted">
                Loading product details&hellip;
              </p>
            </div>
          </div>
        ) : showCatalogError ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-danger-soft text-danger">
              <AlertCircle aria-hidden="true" className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <p className="font-display text-2xl text-ink">
                Saved bag unavailable
              </p>
              <p className="max-w-[30ch] text-sm text-ink-muted">
                You have {unitCount} saved {unitCount === 1 ? "item" : "items"},
                but product prices could not load because the catalog request
                failed.
              </p>
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-2.5">
              {onRetryCatalog && (
                <Button variant="primary" pill onClick={onRetryCatalog}>
                  <RefreshCw aria-hidden="true" className="h-4 w-4" />
                  <span>Retry catalog</span>
                </Button>
              )}
              <Button
                variant="ghost"
                pill
                onClick={onClear}
                className="text-ink-muted hover:text-danger"
              >
                Clear saved bag
              </Button>
            </div>
          </div>
        ) : lines.length === 0 ? (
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
            <Button
              variant="primary"
              pill
              onClick={handleClose}
              className="mt-2"
            >
              Continue shopping
            </Button>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-line px-6">
              <AnimatePresence initial={false}>
                {lines.map((line) => (
                  <CartLine
                    key={line.product.id}
                    line={line}
                    onIncrement={(id, maxStock) => {
                      setConfirmClear(false);
                      onIncrement(id, maxStock);
                    }}
                    onDecrement={(id) => {
                      setConfirmClear(false);
                      onDecrement(id);
                    }}
                    onRemove={(id) => {
                      setConfirmClear(false);
                      onRemove(id);
                    }}
                  />
                ))}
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

              {confirmClear ? (
                <div className="mt-4 flex items-center justify-between gap-3 rounded-[var(--radius-control)] border border-line bg-surface p-3">
                  <span className="text-sm font-medium text-ink">
                    Clear all items?
                  </span>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="md"
                      pill
                      onClick={() => setConfirmClear(false)}
                    >
                      Cancel
                    </Button>
                    <Button
                      variant="danger"
                      size="md"
                      pill
                      onClick={handleConfirmClear}
                    >
                      Yes, clear
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                  <Button
                    variant="primary"
                    pill
                    fullWidth
                    onClick={handleClose}
                  >
                    Continue shopping
                  </Button>
                  <Button
                    variant="ghost"
                    pill
                    onClick={() => setConfirmClear(true)}
                    className="shrink-0 text-ink-muted hover:text-danger"
                  >
                    Clear bag
                  </Button>
                </div>
              )}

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
