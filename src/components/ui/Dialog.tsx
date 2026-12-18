"use client";

import { X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import {
  useEffect,
  useId,
  useRef,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { IconButton } from "@/components/ui/IconButton";
import { cn } from "@/lib/utils/cn";

export type DialogVariant = "drawer" | "modal";

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  variant?: DialogVariant;
  triggerRef?: RefObject<HTMLElement | null>;
  closeLabel?: string;
  hideHeader?: boolean;
  className?: string;
  children: ReactNode;
}

export function Dialog({
  open,
  onClose,
  title,
  description,
  variant = "modal",
  triggerRef,
  closeLabel = "Close dialog",
  hideHeader = false,
  className,
  children,
}: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (document.activeElement instanceof HTMLElement) {
        previousFocusRef.current = document.activeElement;
      }
      if (!dialog.open) {
        dialog.showModal();
      }
      document.body.style.overflow = "hidden";
    } else if (!document.querySelector("dialog[open]")) {
      document.body.style.overflow = "";
    }

    return () => {
      if (!document.querySelector("dialog[open]")) {
        document.body.style.overflow = "";
      }
    };
  }, [open]);

  const restoreFocus = () => {
    if (document.querySelector("dialog[open]")) return;
    const target = triggerRef?.current ?? previousFocusRef.current;
    if (target && target.isConnected) {
      target.focus();
    }
  };

  const handleExitComplete = () => {
    const dialog = dialogRef.current;
    if (dialog?.open) {
      dialog.close();
    }
    if (!document.querySelector("dialog[open]")) {
      document.body.style.overflow = "";
    }
    restoreFocus();
  };

  const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === dialogRef.current) {
      onClose();
    }
  };

  const isDrawer = variant === "drawer";

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={handleBackdropClick}
      className={cn(
        "m-0 hidden h-dvh max-h-none w-screen max-w-none bg-transparent p-0 text-ink backdrop:bg-transparent focus:outline-none open:flex",
        isDrawer
          ? "items-end justify-end sm:items-stretch"
          : "items-end justify-center sm:items-center sm:p-6",
      )}
    >
      <AnimatePresence onExitComplete={handleExitComplete}>
        {open && (
          <>
            <motion.div
              key="dialog-backdrop"
              aria-hidden="true"
              onClick={onClose}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="fixed inset-0 bg-ink/45 backdrop-blur-[2px] dark:bg-black/65"
            />

            <motion.div
              key="dialog-panel"
              initial={
                isDrawer
                  ? { opacity: 0, x: 40, y: 12 }
                  : { opacity: 0, scale: 0.97, y: 16 }
              }
              animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
              exit={
                isDrawer
                  ? { opacity: 0, x: 40, y: 12 }
                  : { opacity: 0, scale: 0.97, y: 16 }
              }
              transition={{
                type: "spring",
                stiffness: 380,
                damping: 34,
                mass: 0.85,
              }}
              className={cn(
                "relative z-10 flex flex-col border border-line bg-surface text-ink",
                isDrawer
                  ? "h-[92dvh] w-full rounded-t-[var(--radius-panel)] shadow-[var(--shadow-drawer)] sm:h-dvh sm:max-w-[440px] sm:rounded-none sm:rounded-l-[var(--radius-panel)]"
                  : "max-h-[92dvh] w-full rounded-t-[var(--radius-panel)] shadow-[var(--shadow-md)] sm:max-w-3xl sm:rounded-[var(--radius-panel)]",
                className,
              )}
            >
              {!hideHeader ? (
                <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-5">
                  <div className="min-w-0">
                    <h2
                      id={titleId}
                      className="font-display text-2xl leading-tight tracking-tight text-ink"
                    >
                      {title}
                    </h2>
                    {description && (
                      <p
                        id={descriptionId}
                        className="mt-1 text-sm text-ink-muted"
                      >
                        {description}
                      </p>
                    )}
                  </div>
                  <IconButton
                    label={closeLabel}
                    variant="ghost"
                    size="md"
                    onClick={onClose}
                    className="-mr-2 -mt-1"
                  >
                    <X aria-hidden="true" className="h-5 w-5" />
                  </IconButton>
                </div>
              ) : (
                <h2 id={titleId} className="sr-only">
                  {title}
                </h2>
              )}

              <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </dialog>
  );
}
