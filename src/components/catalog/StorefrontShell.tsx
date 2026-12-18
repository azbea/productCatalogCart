"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { ProductGrid } from "@/components/catalog/ProductGrid";
import { QuickView } from "@/components/catalog/QuickView";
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
import { useCart } from "@/hooks/useCart";
import { useCatalogParams } from "@/hooks/useCatalogParams";
import { useProducts } from "@/hooks/useProducts";
import {
  selectCartLines,
  selectCartSubtotalCents,
} from "@/lib/cart/selectors";
import {
  deriveCategoryChips,
  resolveCategorySlug,
  selectVisible,
} from "@/lib/catalog/selectors";
import { getPreferredScrollBehavior } from "@/lib/utils/scroll";
import type { Product } from "@/types/product";

const PAGE_SIZE = 24;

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
    items: cartItems,
    hydrated: cartHydrated,
    unitCount,
    addItem,
    incrementItem,
    decrementItem,
    removeItem,
    clearCart,
    reconcileWithProducts,
    getItemQuantity,
  } = useCart();

  useEffect(() => {
    if (!cartHydrated || status !== "success") return;
    reconcileWithProducts(products);
  }, [cartHydrated, status, products, cartItems, reconcileWithProducts]);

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
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const [pagination, setPagination] = useState<{ key: string; limit: number }>({
    key: "",
    limit: PAGE_SIZE,
  });

  const cartTriggerRef = useRef<HTMLButtonElement | null>(null);
  const quickViewTriggerRef = useRef<HTMLElement | null>(null);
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

  const cartLines = useMemo(
    () => selectCartLines(cartItems, productById),
    [cartItems, productById],
  );

  const subtotalCents = useMemo(
    () => selectCartSubtotalCents(cartLines),
    [cartLines],
  );

  const handleFocusSearch = () => {
    catalogRef.current?.scrollIntoView({
      behavior: getPreferredScrollBehavior(),
      block: "start",
    });
    window.requestAnimationFrame(() => {
      searchInputRef.current?.focus({ preventScroll: true });
    });
  };

  const handleOpenCart = useCallback(() => {
    setCartOpen(true);
  }, []);

  const handleOpenQuickView = useCallback(
    (product: Product, trigger: HTMLElement) => {
      quickViewTriggerRef.current = trigger;
      setQuickViewProduct(product);
      setQuickViewOpen(true);
    },
    [],
  );

  const handleShowMore = () => {
    setPagination({
      key: filterKey,
      limit: visibleLimit + PAGE_SIZE,
    });
  };

  const remainingCount = Math.max(
    0,
    filteredProducts.length - visibleProducts.length,
  );

  return (
    <div id="top" className="flex min-h-dvh flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-accent focus:px-4 focus:py-2.5 focus:text-sm focus:font-medium focus:text-accent-ink focus:shadow-[var(--shadow-md)]"
      >
        Skip to main content
      </a>

      <AnnouncementBar />

      <Header
        cartCount={unitCount}
        cartHydrated={cartHydrated}
        onOpenCart={() => setCartOpen(true)}
        onSearchClick={handleFocusSearch}
        cartTriggerRef={cartTriggerRef}
      />

      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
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
                getItemQuantity={getItemQuantity}
                onOpenCart={handleOpenCart}
                onOpenQuickView={handleOpenQuickView}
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
        hydrated={cartHydrated}
        catalogStatus={status}
        onRetryCatalog={retry}
        onIncrement={incrementItem}
        onDecrement={decrementItem}
        onRemove={removeItem}
        onClear={clearCart}
      />

      <QuickView
        product={quickViewProduct}
        open={quickViewOpen}
        onClose={() => setQuickViewOpen(false)}
        onOpenCart={handleOpenCart}
        triggerRef={quickViewTriggerRef}
        quantityInCart={quickViewProduct ? getItemQuantity(quickViewProduct.id) : 0}
        onAddToCart={addItem}
      />
    </div>
  );
}
