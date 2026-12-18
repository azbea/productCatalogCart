"use client";

import { useMemo, useRef, useState } from "react";
import { CartDrawer, type CartDrawerLine } from "@/components/cart/CartDrawer";
import { ProductGrid } from "@/components/catalog/ProductGrid";
import {
  CatalogEmptyApiState,
  CatalogErrorState,
  CatalogNoResultsState,
  ProductGridSkeleton,
} from "@/components/catalog/States";
import { Toolbar } from "@/components/catalog/Toolbar";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { Hero } from "@/components/layout/Hero";
import { Button } from "@/components/ui/Button";
import { useCatalogParams } from "@/hooks/useCatalogParams";
import { useProducts } from "@/hooks/useProducts";
import {
  deriveCategoryChips,
  resolveCategorySlug,
  selectVisible,
} from "@/lib/catalog/selectors";
import type { Product } from "@/types/product";

const PAGE_SIZE = 24;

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
  const {
    inputQuery,
    debouncedQuery,
    category,
    sort,
    setInputQuery,
    setCategory,
    setSort,
    clearQuery,
    resetFilters,
  } = useCatalogParams();

  const [cartOpen, setCartOpen] = useState(false);
  const [demoCart, setDemoCart] = useState<DemoCartItem[]>([]);
  const [pagination, setPagination] = useState<{ key: string; limit: number }>({
    key: "",
    limit: PAGE_SIZE,
  });

  const cartTriggerRef = useRef<HTMLButtonElement | null>(null);
  const catalogRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const { chips: categories, totalMatchingSearch } = useMemo(
    () => deriveCategoryChips(products, debouncedQuery),
    [products, debouncedQuery],
  );

  const effectiveCategory = useMemo(
    () => resolveCategorySlug(category, categories),
    [category, categories],
  );

  const filteredProducts = useMemo(
    () =>
      selectVisible(products, {
        query: debouncedQuery,
        category: effectiveCategory,
        sort,
      }),
    [products, debouncedQuery, effectiveCategory, sort],
  );

  const filterKey = `${debouncedQuery.trim().toLowerCase()}|${effectiveCategory}|${sort}`;
  const visibleLimit =
    pagination.key === filterKey ? pagination.limit : PAGE_SIZE;

  const visibleProducts = useMemo(
    () => filteredProducts.slice(0, visibleLimit),
    [filteredProducts, visibleLimit],
  );

  const selectedCategoryLabel = useMemo(() => {
    if (effectiveCategory === "all") return null;
    return (
      categories.find((item) => item.slug === effectiveCategory)?.label ?? null
    );
  }, [categories, effectiveCategory]);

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

  const handleFocusSearch = () => {
    catalogRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    window.requestAnimationFrame(() => {
      searchInputRef.current?.focus({ preventScroll: true });
    });
  };

  const handleShowMore = () => {
    setPagination({
      key: filterKey,
      limit: visibleLimit + PAGE_SIZE,
    });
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

  const remainingCount = Math.max(
    0,
    filteredProducts.length - visibleProducts.length,
  );

  return (
    <div id="top" className="flex min-h-dvh flex-col">
      <AnnouncementBar />

      <Header
        cartCount={unitCount}
        onOpenCart={() => setCartOpen(true)}
        onSearchClick={handleFocusSearch}
        cartTriggerRef={cartTriggerRef}
      />

      <main className="flex-1">
        <Hero
          collageProducts={collageProducts}
          productCount={products.length}
          categoryCount={categories.length}
          loading={status === "loading"}
          onSearchClick={handleFocusSearch}
        />

        <div ref={catalogRef}>
          <Toolbar
            query={inputQuery}
            onQueryChange={setInputQuery}
            sort={sort}
            onSortChange={setSort}
            categories={categories}
            selectedCategory={effectiveCategory}
            onSelectCategory={setCategory}
            resultCount={filteredProducts.length}
            totalMatchingSearch={totalMatchingSearch}
            searchInputRef={searchInputRef}
            controlsDisabled={status !== "success" || products.length === 0}
          />
        </div>

        <section
          aria-label="Product catalog"
          className="mx-auto w-full max-w-[1360px] px-4 py-8 sm:px-8 sm:py-10"
        >
          {status === "loading" && <ProductGridSkeleton count={8} />}

          {status === "error" && (
            <CatalogErrorState message={error.message} onRetry={retry} />
          )}

          {status === "success" && products.length === 0 && (
            <CatalogEmptyApiState onRetry={retry} />
          )}

          {status === "success" &&
            products.length > 0 &&
            filteredProducts.length === 0 && (
              <CatalogNoResultsState
                query={debouncedQuery}
                categoryLabel={selectedCategoryLabel}
                onClearQuery={clearQuery}
                onResetAll={resetFilters}
              />
            )}

          {status === "success" && visibleProducts.length > 0 && (
            <>
              <ProductGrid
                products={visibleProducts}
                onAddToCart={handleAddDemoItem}
              />

              <div className="mt-10 flex flex-col items-center gap-3 border-t border-line pt-8">
                <p className="text-sm tabular-nums text-ink-muted">
                  Showing {visibleProducts.length} of {filteredProducts.length}{" "}
                  {filteredProducts.length === 1 ? "product" : "products"}
                </p>

                {remainingCount > 0 && (
                  <Button variant="secondary" pill onClick={handleShowMore}>
                    Show {Math.min(PAGE_SIZE, remainingCount)} more
                  </Button>
                )}
              </div>
            </>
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
