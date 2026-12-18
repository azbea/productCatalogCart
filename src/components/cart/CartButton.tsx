"use client";

import { ShoppingBag } from "lucide-react";
import { motion } from "motion/react";
import { forwardRef } from "react";
import { cn } from "@/lib/utils/cn";

export interface CartButtonProps {
  unitCount: number;
  onClick: () => void;
  className?: string;
}

export const CartButton = forwardRef<HTMLButtonElement, CartButtonProps>(
  function CartButton({ unitCount, onClick, className }, ref) {
    return (
      <button
        ref={ref}
        type="button"
        onClick={onClick}
        aria-label={`Open shopping bag (${unitCount} ${unitCount === 1 ? "item" : "items"})`}
        className={cn(
          "relative inline-flex h-11 items-center gap-2.5 rounded-full border border-line-strong bg-surface px-4 text-sm font-medium text-ink transition-colors duration-150 hover:bg-surface-2 active:scale-[0.98] cursor-pointer",
          className,
        )}
      >
        <ShoppingBag aria-hidden="true" className="h-[18px] w-[18px]" />
        <span className="hidden sm:inline">Bag</span>
        <motion.span
          key={unitCount}
          initial={{ scale: 0.72 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 520, damping: 24 }}
          className={cn(
            "inline-flex min-w-6 items-center justify-center rounded-full px-1.5 py-0.5 text-xs font-semibold tabular-nums",
            unitCount > 0
              ? "bg-accent text-accent-ink"
              : "bg-surface-2 text-ink-muted",
          )}
        >
          {unitCount}
        </motion.span>
      </button>
    );
  },
);
