"use client";

import { Moon, Sun } from "lucide-react";
import type { MouseEvent } from "react";
import { useTheme } from "@/components/layout/ThemeProvider";
import { cn } from "@/lib/utils/cn";

interface ThemeToggleProps {
  className?: string;
}

export function ThemeToggle({ className }: ThemeToggleProps) {
  const { theme, mounted, toggleTheme } = useTheme();

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x =
      event.clientX > 0 ? event.clientX : rect.left + rect.width / 2;
    const y =
      event.clientY > 0 ? event.clientY : rect.top + rect.height / 2;

    toggleTheme({ x, y });
  };

  const label = !mounted
    ? "Toggle color theme"
    : theme === "dark"
      ? "Switch to light mode"
      : "Switch to dark mode";

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={label}
      title={label}
      className={cn(
        "relative inline-flex h-11 w-11 items-center justify-center rounded-full border border-line-strong bg-surface text-ink transition-colors duration-200 hover:bg-surface-2 active:scale-[0.97]",
        className,
      )}
    >
      <Sun
        aria-hidden="true"
        className="h-[18px] w-[18px] rotate-0 scale-100 opacity-100 transition-all duration-300 dark:-rotate-90 dark:scale-0 dark:opacity-0"
      />
      <Moon
        aria-hidden="true"
        className="absolute h-[18px] w-[18px] rotate-90 scale-0 opacity-0 transition-all duration-300 dark:rotate-0 dark:scale-100 dark:opacity-100"
      />
    </button>
  );
}
