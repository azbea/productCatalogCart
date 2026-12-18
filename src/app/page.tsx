import { Suspense } from "react";
import { ProductGridSkeleton } from "@/components/catalog/States";
import { StorefrontShell } from "@/components/catalog/StorefrontShell";

function StorefrontFallback() {
  return (
    <div className="mx-auto max-w-[1360px] px-4 py-12 sm:px-8">
      <ProductGridSkeleton count={8} />
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<StorefrontFallback />}>
      <StorefrontShell />
    </Suspense>
  );
}
