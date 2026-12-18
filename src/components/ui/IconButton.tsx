import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export type IconButtonVariant = "ghost" | "surface" | "outline" | "accent";
export type IconButtonSize = "sm" | "md" | "lg";

export interface IconButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "aria-label"> {
  label: string;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  children: ReactNode;
}

const variantClasses: Record<IconButtonVariant, string> = {
  ghost:
    "bg-transparent text-ink border border-transparent hover:bg-surface-2",
  surface:
    "bg-surface text-ink border border-line hover:bg-surface-2 shadow-[var(--shadow-sm)]",
  outline:
    "bg-surface text-ink border border-line-strong hover:bg-surface-2",
  accent:
    "bg-accent text-accent-ink border border-transparent hover:opacity-92",
};

const sizeClasses: Record<IconButtonSize, string> = {
  sm: "h-9 w-9",
  md: "h-11 w-11",
  lg: "h-12 w-12",
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  function IconButton(
    {
      label,
      title,
      variant = "outline",
      size = "md",
      type = "button",
      className,
      children,
      ...props
    },
    ref,
  ) {
    return (
      <button
        ref={ref}
        type={type}
        aria-label={label}
        title={title ?? label}
        className={cn(
          "inline-flex shrink-0 items-center justify-center rounded-full transition-all duration-150 cursor-pointer active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-45",
          variantClasses[variant],
          sizeClasses[size],
          className,
        )}
        {...props}
      >
        {children}
      </button>
    );
  },
);
