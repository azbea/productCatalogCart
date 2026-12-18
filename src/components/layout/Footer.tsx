import { ArrowUp, ArrowUpRight } from "lucide-react";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-line bg-surface">
      <div className="mx-auto flex max-w-[1360px] flex-col gap-6 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div className="flex flex-col gap-1.5">
          <a
            href="#top"
            className="w-fit font-display text-2xl leading-none tracking-tight text-ink"
          >
            SNR
          </a>
          <p className="text-sm text-ink-muted">
            Demo storefront · Product data and imagery served by DummyJSON.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <a
            href="#top"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line-strong bg-bg px-4 text-sm font-medium text-ink transition-colors hover:bg-surface-2"
          >
            <ArrowUp aria-hidden="true" className="h-4 w-4" />
            <span>Back to top</span>
          </a>

          <a
            href="https://dummyjson.com/products"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line-strong bg-bg px-4 text-sm font-medium text-ink transition-colors hover:bg-surface-2"
          >
            <span>DummyJSON API</span>
            <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
          </a>

          <ThemeToggle />
        </div>
      </div>
    </footer>
  );
}
