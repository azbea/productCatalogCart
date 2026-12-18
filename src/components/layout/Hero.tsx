"use client";

import { ArrowDownRight, Search } from "lucide-react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/Button";
import { SafeImage } from "@/components/ui/SafeImage";
import { Skeleton } from "@/components/ui/Skeleton";
import type { Product } from "@/types/product";

export interface HeroProps {
  collageProducts: Product[];
  productCount: number;
  categoryCount: number;
  loading?: boolean;
  onSearchClick: () => void;
}

export function Hero({
  collageProducts,
  productCount,
  categoryCount,
  loading = false,
  onSearchClick,
}: HeroProps) {
  const slots = [0, 1, 2].map((index) => collageProducts[index] ?? null);

  return (
    <section className="relative overflow-hidden border-b border-line">
      {/* Subtle CSS grain texture on hero surface only */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.03] dark:opacity-[0.045]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 160 160' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />

      <div className="relative mx-auto grid max-w-[1360px] items-center gap-6 px-4 py-6 sm:px-8 sm:py-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10 lg:py-9">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col items-start"
        >
          <p className="text-micro text-ink-muted">
            Curated Storefront · Concept Edition
          </p>

          <h1 className="text-display-hero mt-2.5 max-w-[14ch] text-ink">
            Objects of <span className="italic">quiet</span> utility.
          </h1>

          <p className="mt-3 max-w-[46ch] text-base text-ink-muted sm:text-[1.0625rem]">
            An editorial collection spanning fragrance, beauty, home furnishings,
            and pantry staples — browsed live from DummyJSON.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <a
              href="#catalog"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-6 text-sm font-medium text-accent-ink transition-opacity duration-150 hover:opacity-92 active:scale-[0.99]"
            >
              <span>Shop the collection</span>
              <ArrowDownRight aria-hidden="true" className="h-4 w-4" />
            </a>

            <Button
              variant="secondary"
              pill
              onClick={onSearchClick}
            >
              <Search aria-hidden="true" className="h-4 w-4" />
              <span>Search products</span>
            </Button>
          </div>

          <dl className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line pt-3.5 text-sm text-ink-muted">
            <div className="flex flex-row-reverse items-baseline gap-1.5">
              <dt>products</dt>
              <dd className="font-medium tabular-nums text-ink">
                {productCount > 0 ? productCount : "—"}
              </dd>
            </div>
            <span aria-hidden="true" className="text-line-strong">
              ·
            </span>
            <div className="flex flex-row-reverse items-baseline gap-1.5">
              <dt>categories</dt>
              <dd className="font-medium tabular-nums text-ink">
                {categoryCount > 0 ? categoryCount : "—"}
              </dd>
            </div>
          </dl>
        </motion.div>

        {/* Compact 3-up strip on phones so toolbar/cards stay near the fold; asymmetric collage on sm+ */}
        <div className="grid grid-cols-3 gap-2.5 sm:hidden">
          {slots.map((slot, index) => (
            <div
              key={slot?.id ?? index}
              className="overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface p-1.5 shadow-[var(--shadow-sm)]"
            >
              {loading ? (
                <Skeleton className="aspect-square w-full rounded-[14px]" />
              ) : (
                <SafeImage
                  src={slot?.thumbnail}
                  alt={slot?.title ?? "Featured catalog item"}
                  sizes="30vw"
                  priority
                  aspectClassName="aspect-square"
                  paddingClassName="p-2"
                  stageClassName="rounded-[14px]"
                />
              )}
            </div>
          ))}
        </div>

        {/* Editorial product collage (sm+) — fixed aspect frames prevent layout shift */}
        <div className="hidden sm:grid sm:grid-cols-12 sm:items-end sm:gap-4 lg:max-w-[480px] lg:justify-self-end">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="col-span-5 overflow-hidden rounded-t-full rounded-b-[var(--radius-card)] border border-line bg-surface p-2 shadow-[var(--shadow-sm)]"
          >
            {loading ? (
              <Skeleton className="aspect-[3/4] w-full rounded-t-full rounded-b-[14px]" />
            ) : (
              <SafeImage
                src={slots[0]?.thumbnail}
                alt={slots[0]?.title ?? "Featured catalog item"}
                sizes="(max-width: 1024px) 40vw, 240px"
                priority
                aspectClassName="aspect-[3/4]"
                paddingClassName="p-3 sm:p-4"
                stageClassName="rounded-t-full rounded-b-[14px]"
              />
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="col-span-7 grid grid-rows-2 gap-3 sm:gap-4"
          >
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <div className="overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface p-2 shadow-[var(--shadow-sm)]">
                {loading ? (
                  <Skeleton className="aspect-square w-full rounded-[14px]" />
                ) : (
                  <SafeImage
                    src={slots[1]?.thumbnail}
                    alt={slots[1]?.title ?? "Featured fragrance"}
                    sizes="(max-width: 1024px) 28vw, 180px"
                    priority
                    aspectClassName="aspect-square"
                    paddingClassName="p-3"
                    stageClassName="rounded-[14px]"
                  />
                )}
              </div>

              <div className="overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface p-2 shadow-[var(--shadow-sm)]">
                {loading ? (
                  <Skeleton className="aspect-square w-full rounded-[14px]" />
                ) : (
                  <SafeImage
                    src={slots[2]?.thumbnail}
                    alt={slots[2]?.title ?? "Featured furniture"}
                    sizes="(max-width: 1024px) 28vw, 180px"
                    priority
                    aspectClassName="aspect-square"
                    paddingClassName="p-3"
                    stageClassName="rounded-[14px]"
                  />
                )}
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-[var(--radius-card)] border border-line bg-surface p-4 shadow-[var(--shadow-sm)] sm:p-5">
              <span className="text-micro text-ink-muted">Selected</span>
              {loading ? (
                <div className="mt-2 space-y-2">
                  <Skeleton radius="sm" className="h-6 w-3/4" />
                  <Skeleton radius="sm" className="h-3.5 w-1/3" />
                </div>
              ) : (
                <>
                  <p className="mt-2 font-display text-xl leading-snug text-ink sm:text-2xl">
                    {slots[0]?.title ?? "Curated daily pieces"}
                  </p>
                  <span className="mt-2 text-xs text-ink-muted">
                    {slots[0]?.categoryLabel ?? "Live catalog"}
                  </span>
                </>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
