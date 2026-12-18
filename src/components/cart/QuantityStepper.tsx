"use client";

import { Minus, Plus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

export interface QuantityStepperProps {
  productTitle: string;
  quantity: number;
  maxStock: number;
  onIncrement: () => void;
  onDecrement: () => void;
}

export function QuantityStepper({
  productTitle,
  quantity,
  maxStock,
  onIncrement,
  onDecrement,
}: QuantityStepperProps) {
  const atCap = quantity >= maxStock;

  return (
    <div className="inline-flex items-center rounded-full border border-line-strong bg-bg p-0.5">
      <button
        type="button"
        onClick={onDecrement}
        aria-label={
          quantity === 1
            ? `Remove ${productTitle} (decrementing from 1 removes item)`
            : `Decrease quantity of ${productTitle}`
        }
        title={
          quantity === 1 ? "Remove item from bag" : "Decrease quantity"
        }
        className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-surface-2 cursor-pointer"
      >
        <Minus aria-hidden="true" className="h-3.5 w-3.5" />
      </button>

      <div className="relative flex h-6 min-w-8 items-center justify-center overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={quantity}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.14, ease: "easeOut" }}
            className="text-center text-sm font-medium tabular-nums text-ink"
          >
            {quantity}
          </motion.span>
        </AnimatePresence>
      </div>

      <button
        type="button"
        disabled={atCap}
        onClick={onIncrement}
        aria-label={
          atCap
            ? `Maximum available stock (${maxStock}) reached for ${productTitle}`
            : `Increase quantity of ${productTitle}`
        }
        title={
          atCap
            ? `Maximum available stock (${maxStock}) reached`
            : "Increase quantity"
        }
        className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
      >
        <Plus aria-hidden="true" className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
