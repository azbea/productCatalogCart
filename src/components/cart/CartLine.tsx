"use client";

import { Trash2 } from "lucide-react";
import { motion } from "motion/react";
import { QuantityStepper } from "@/components/cart/QuantityStepper";
import { IconButton } from "@/components/ui/IconButton";
import { SafeImage } from "@/components/ui/SafeImage";
import type { CartLineModel } from "@/lib/cart/selectors";
import { formatCents } from "@/lib/format/money";

export interface CartLineProps {
  line: CartLineModel;
  onIncrement: (productId: number, maxStock: number) => void;
  onDecrement: (productId: number) => void;
  onRemove: (productId: number) => void;
}

export function CartLine({
  line,
  onIncrement,
  onDecrement,
  onRemove,
}: CartLineProps) {
  const { product, quantity, lineTotalCents, atStockCap } = line;

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 24 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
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
            size="md"
            onClick={() => onRemove(product.id)}
            className="-mr-2 -mt-1 text-ink-muted hover:text-danger"
          >
            <Trash2 aria-hidden="true" className="h-4 w-4" />
          </IconButton>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <QuantityStepper
            productTitle={product.title}
            quantity={quantity}
            maxStock={product.stock}
            onIncrement={() => onIncrement(product.id, product.stock)}
            onDecrement={() => onDecrement(product.id)}
          />

          <p className="text-sm font-semibold tabular-nums text-ink">
            {formatCents(lineTotalCents)}
          </p>
        </div>

        {atStockCap && (
          <p className="text-xs text-ink-muted">
            Max available stock ({product.stock}) reached
          </p>
        )}
      </div>
    </motion.li>
  );
}
