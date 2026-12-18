"use client";

import { ShoppingBag } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { useState, type RefObject } from "react";
import { CartLine } from "@/components/cart/CartLine";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import type { CartLineModel } from "@/lib/cart/selectors";
import { formatCents } from "@/lib/format/money";

export interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
  lines: CartLineModel[];
  unitCount: number;
  subtotalCents: number;
  onIncrement: (productId: number, maxStock: number) => void;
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
  const [confirmClear, setConfirmClear] = useState(false);

  const handleClose = () => {
    setConfirmClear(false);
    onClose();
  };

  const handleConfirmClear = () => {
    setConfirmClear(false);
    onClear();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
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
        <p aria-live="polite" className="sr-only">
          {unitCount === 0
            ? "Shopping bag is empty."
            : `Shopping bag has ${unitCount} ${unitCount === 1 ? "item" : "items"}, subtotal ${formatCents(subtotalCents)}.`}
        </p>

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
                      size="sm"
                      pill
                      onClick={() => setConfirmClear(false)}
                    >
                      Cancel
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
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
