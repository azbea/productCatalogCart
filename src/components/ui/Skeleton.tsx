import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

export type SkeletonRadius = "control" | "card" | "panel" | "full" | "sm";

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  radius?: SkeletonRadius;
}

const radiusClasses: Record<SkeletonRadius, string> = {
  sm: "rounded-md",
  control: "rounded-[var(--radius-control)]",
  card: "rounded-[var(--radius-card)]",
  panel: "rounded-[var(--radius-panel)]",
  full: "rounded-full",
};

export function Skeleton({
  radius = "control",
  className,
  ...props
}: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("snr-skeleton", radiusClasses[radius], className)}
      {...props}
    />
  );
}
