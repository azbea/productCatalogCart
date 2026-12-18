"use client";

import { X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useSyncExternalStore } from "react";

const STORAGE_KEY = "snr-announcement-dismissed";
const listeners = new Set<() => void>();

function readDismissed(): boolean {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function subscribe(onChange: () => void): () => void {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
}

export function AnnouncementBar() {
  const dismissed = useSyncExternalStore(
    subscribe,
    readDismissed,
    () => false,
  );

  const handleDismiss = () => {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Ignore storage errors.
    }
    for (const listener of listeners) {
      listener();
    }
  };

  return (
    <AnimatePresence initial={false}>
      {!dismissed && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          className="overflow-hidden bg-accent text-accent-ink"
        >
          <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-4 px-4 py-2 text-xs sm:px-8">
            <span className="hidden sm:inline-block w-8" aria-hidden="true" />
            <p className="text-center font-medium tracking-wide">
              Demo storefront · Live catalog powered by DummyJSON
            </p>
            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Dismiss announcement"
              className="inline-flex h-11 w-11 -my-2 -mr-2 shrink-0 items-center justify-center rounded-full text-accent-ink/85 transition-colors hover:bg-accent-ink/15 hover:text-accent-ink cursor-pointer"
            >
              <X aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
