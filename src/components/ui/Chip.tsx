import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
  dimmed?: boolean;
  count?: number;
  children: ReactNode;
}

export const Chip = forwardRef<HTMLButtonElement, ChipProps>(function Chip(
  {
    selected = false,
    dimmed = false,
    count,
    className,
    type = "button",
    children,
    ...props
  },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      aria-pressed={selected}
      className={cn(
        "inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-medium whitespace-nowrap transition-all duration-150 cursor-pointer active:scale-[0.98]",
        selected
          ? "border-accent bg-accent text-accent-ink shadow-[var(--shadow-sm)]"
          : "border-line-strong bg-surface text-ink hover:bg-surface-2",
        dimmed && !selected && "opacity-45",
        className,
      )}
      {...props}
    >
      <span>{children}</span>
      {typeof count === "number" && (
        <span
          className={cn(
            "tabular-nums text-xs",
            selected ? "text-accent-ink/85" : "text-ink-muted",
          )}
        >
          {count}
        </span>
      )}
    </button>
  );
});
