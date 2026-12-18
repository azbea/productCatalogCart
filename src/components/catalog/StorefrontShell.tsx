"use client";

import { useMemo, useRef, useState } from "react";
import { CartDrawer, type CartDrawerLine } from "@/components/cart/CartDrawer";
import type { CategoryChipItem } from "@/components/catalog/CategoryChips";
import { ProductGrid } from "@/components/catalog/ProductGrid";
import type { SortOption } from "@/components/catalog/SortSelect";
import {
  CatalogEmptyApiState,
  CatalogErrorState,
  ProductGridSkeleton,
} from "@/components/catalog/States";
import { Toolbar } from "@/components/catalog/Toolbar";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { Hero } from "@/components/layout/Hero";
import { useProducts } from "@/hooks/useProducts";
import type { Product } from "@/types/product";

interface DemoCartItem {
  productId: number;
  quantity: number;
}

function selectCollageProducts(products: Product[]): Product[] {
  if (products.length <= 3) return products;

  const picked: Product[] = [];
  const seenCategories = new Set<string>();

  for (const product of products) {
    if (!product.thumbnail) continue;
    if (!seenCategories.has(product.category)) {
      seenCategories.add(product.category);
      picked.push(product);
      if (picked.length === 3) return picked;
    }
  }

  for (const product of products) {
    if (picked.length === 3) break;
    if (!picked.some((item) => item.id === product.id)) {
      picked.push(product);
    }
  }

  return picked;
}

export function StorefrontShell() {
  const { status, products, error, retry } = useProducts();

  const [cartOpen, setCartOpen] = useState(false);
  const [demoCart, setDemoCart] = useState<DemoCartItem[]>([]);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortOption>("featured");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const cartTriggerRef = useRef<HTMLButtonElement | null>(null);
  const catalogRef = useRef<HTMLDivElement | null>(null);

  const categories = useMemo<CategoryChipItem[]>(() => {
    const map = new Map<string, CategoryChipItem>();
    for (const product of products) {
      const existing = map.get(product.category);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(product.category, {
          slug: product.category,
          label: product.categoryLabel,
          count: 1,
        });
      }
    }
    return Array.from(map.values());
  }, [products]);

  const collageProducts = useMemo(
    () => selectCollageProducts(products),
    [products],
  );

  const productById = useMemo(
    () => new Map(products.map((product) => [product.id, product])),
    [products],
  );

  const cartLines = useMemo<CartDrawerLine[]>(() => {
    const lines: CartDrawerLine[] = [];
    for (const item of demoCart) {
      const product = productById.get(item.productId);
      if (product) {
        lines.push({ product, quantity: item.quantity });
      }
    }
    return lines;
  }, [demoCart, productById]);

  const unitCount = useMemo(
    () => cartLines.reduce((sum, line) => sum + line.quantity, 0),
    [cartLines],
  );

  const subtotalCents = useMemo(
    () =>
      cartLines.reduce(
        (sum, line) => sum + line.product.priceCents * line.quantity,
        0,
      ),
    [cartLines],
  );

  const handleScrollToCatalog = () => {
    catalogRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleAddDemoItem = (product: Product) => {
    setDemoCart((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) {
        return prev.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: Math.min(item.quantity + 1, product.stock) }
            : item,
        );
      }
      return [...prev, { productId: product.id, quantity: 1 }];
    });
  };

  const handleIncrementDemo = (productId: number) => {
    const product = productById.get(productId);
    if (!product) return;
    setDemoCart((prev) =>
      prev.map((item) =>
        item.productId === productId
          ? { ...item, quantity: Math.min(item.quantity + 1, product.stock) }
          : item,
      ),
    );
  };

  const handleDecrementDemo = (productId: number) => {
    setDemoCart((prev) =>
      prev.flatMap((item) => {
        if (item.productId !== productId) return [item];
        if (item.quantity <= 1) return [];
        return [{ ...item, quantity: item.quantity - 1 }];
      }),
    );
  };

  const handleRemoveDemo = (productId: number) => {
    setDemoCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  const handleClearDemo = () => {
    setDemoCart([]);
  };

  return (
    <div id="top" className="flex min-h-dvh flex-col">
      <AnnouncementBar />

      <Header
        cartCount={unitCount}
        onOpenCart={() => setCartOpen(true)}
        onSearchClick={handleScrollToCatalog}
        cartTriggerRef={cartTriggerRef}
      />

      <main className="flex-1">
        <Hero
          collageProducts={collageProducts}
          productCount={products.length}
          categoryCount={categories.length}
          loading={status === "loading"}
          onSearchClick={handleScrollToCatalog}
        />

        <div ref={catalogRef}>
          <Toolbar
            query={query}
            onQueryChange={setQuery}
            sort={sort}
            onSortChange={setSort}
            categories={categories}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            resultCount={products.length}
            totalMatchingSearch={products.length}
            controlsDisabled
            statusNote="Live DummyJSON catalog loaded — search, category filters, and sorting activate in Stage 5."
          />
        </div>

        <section
          aria-label="Product catalog"
          className="mx-auto w-full max-w-[1360px] px-4 py-8 sm:px-8 sm:py-10"
        >
          {status === "loading" && <ProductGridSkeleton count={8} />}

          {status === "error" && (
            <CatalogErrorState
              message={error.message}
              onRetry={retry}
            />
          )}

          {status === "success" && products.length === 0 && (
            <CatalogEmptyApiState onRetry={retry} />
          )}

          {status === "success" && products.length > 0 && (
            <ProductGrid
              products={products}
              onAddToCart={handleAddDemoItem}
            />
          )}
        </section>
      </main>

      <Footer />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        triggerRef={cartTriggerRef}
        lines={cartLines}
        unitCount={unitCount}
        subtotalCents={subtotalCents}
        onIncrement={handleIncrementDemo}
        onDecrement={handleDecrementDemo}
        onRemove={handleRemoveDemo}
        onClear={handleClearDemo}
      />
    </div>
  );
}
