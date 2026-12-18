"use client";

import { Package } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils/cn";

export interface SafeImageProps {
  src?: string | null;
  alt: string;
  sizes: string;
  priority?: boolean;
  fit?: "contain" | "cover";
  aspectClassName?: string;
  paddingClassName?: string;
  stageClassName?: string;
  imgClassName?: string;
  fallbackLabel?: string;
}

export function SafeImage({
  src,
  alt,
  sizes,
  priority = false,
  fit = "contain",
  aspectClassName = "aspect-square",
  paddingClassName = "p-5",
  stageClassName,
  imgClassName,
  fallbackLabel = "Image unavailable",
}: SafeImageProps) {
  const [erroredSrc, setErroredSrc] = useState<string | null>(null);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);

  const trimmedSrc = typeof src === "string" ? src.trim() : "";
  const hasImage = trimmedSrc.length > 0 && erroredSrc !== trimmedSrc;
  const isLoaded = hasImage && loadedSrc === trimmedSrc;

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden bg-surface-2",
        aspectClassName,
        stageClassName,
      )}
    >
      {hasImage ? (
        <Image
          src={trimmedSrc}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          onLoad={() => setLoadedSrc(trimmedSrc)}
          onError={() => setErroredSrc(trimmedSrc)}
          className={cn(
            "transition-opacity duration-300",
            fit === "contain"
              ? cn("object-contain", paddingClassName)
              : "object-cover",
            isLoaded ? "opacity-100" : "opacity-0",
            imgClassName,
          )}
        />
      ) : (
        <div
          role="img"
          aria-label={alt || fallbackLabel}
          className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center text-ink-muted"
        >
          <Package aria-hidden="true" className="h-7 w-7 stroke-[1.5]" />
          <span className="text-xs font-medium">{fallbackLabel}</span>
        </div>
      )}
    </div>
  );
}
