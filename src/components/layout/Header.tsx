"use client";

import { Search, ShoppingBag } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState, type RefObject } from "react";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { IconButton } from "@/components/ui/IconButton";
import { cn } from "@/lib/utils/cn";

export interface HeaderProps {
  cartCount: number;
  onOpenCart: () => void;
  onSearchClick: () => void;
  cartTriggerRef: RefObject<HTMLButtonElement | null>;
}

export function Header({
  cartCount,
  onOpenCart,
  onSearchClick,
  cartTriggerRef,
}: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-30 transition-all duration-200",
        scrolled
          ? "border-b border-line bg-bg/88 backdrop-blur-md shadow-[var(--shadow-sm)]"
          : "border-b border-transparent bg-bg/50 backdrop-blur-[2px]",
      )}
    >
      <div className="mx-auto flex h-[68px] max-w-[1360px] items-center justify-between gap-4 px-4 sm:px-8">
        <div className="flex items-center gap-8">
          <a
            href="#top"
            className="font-display text-[1.85rem] leading-none tracking-tight text-ink transition-opacity hover:opacity-80"
          >
            SNR
          </a>

          <nav aria-label="Primary" className="hidden items-center gap-6 sm:flex">
            <a
              href="#catalog"
              className="text-sm font-medium text-ink-muted transition-colors hover:text-ink"
            >
              Shop
            </a>
            <a
              href="#categories"
              className="text-sm font-medium text-ink-muted transition-colors hover:text-ink"
            >
              Categories
            </a>
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5">
          <IconButton
            label="Jump to catalog search"
            variant="ghost"
            onClick={onSearchClick}
          >
            <Search aria-hidden="true" className="h-[18px] w-[18px]" />
          </IconButton>

          <ThemeToggle />

          <button
            ref={cartTriggerRef}
            type="button"
            onClick={onOpenCart}
            aria-label={`Open shopping bag (${cartCount} ${cartCount === 1 ? "item" : "items"})`}
            className="relative inline-flex h-11 items-center gap-2.5 rounded-full border border-line-strong bg-surface px-4 text-sm font-medium text-ink transition-colors duration-150 hover:bg-surface-2 active:scale-[0.98] cursor-pointer"
          >
            <ShoppingBag aria-hidden="true" className="h-[18px] w-[18px]" />
            <span className="hidden sm:inline">Bag</span>
            <motion.span
              key={cartCount}
              initial={{ scale: 0.75 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 500, damping: 24 }}
              className={cn(
                "inline-flex min-w-6 items-center justify-center rounded-full px-1.5 py-0.5 text-xs font-semibold tabular-nums",
                cartCount > 0
                  ? "bg-accent text-accent-ink"
                  : "bg-surface-2 text-ink-muted",
              )}
            >
              {cartCount}
            </motion.span>
          </button>
        </div>
      </div>
    </header>
  );
}
