"use client";

import { Search } from "lucide-react";
import { useEffect, useState, type RefObject } from "react";
import { CartButton } from "@/components/cart/CartButton";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { IconButton } from "@/components/ui/IconButton";
import { cn } from "@/lib/utils/cn";

export interface HeaderProps {
  cartCount: number;
  cartHydrated?: boolean;
  onOpenCart: () => void;
  onSearchClick: () => void;
  cartTriggerRef: RefObject<HTMLButtonElement | null>;
}

export function Header({
  cartCount,
  cartHydrated = true,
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

          <CartButton
            ref={cartTriggerRef}
            unitCount={cartCount}
            hydrated={cartHydrated}
            onClick={onOpenCart}
          />
        </div>
      </div>
    </header>
  );
}
