"use client";

import { useCallback, useEffect, useState } from "react";
import {
  fetchProducts,
  PRODUCTS_ENDPOINT,
  ProductsApiError,
} from "@/lib/api/products";
import type { Product } from "@/types/product";

export type ProductsState =
  | {
      status: "loading";
      products: Product[];
      error: null;
    }
  | {
      status: "success";
      products: Product[];
      error: null;
    }
  | {
      status: "error";
      products: Product[];
      error: {
        message: string;
        kind: "network" | "http" | "payload" | "unknown";
      };
    };

export type UseProductsResult = ProductsState & {
  retry: () => void;
};

export function useProducts(
  endpoint: string = PRODUCTS_ENDPOINT,
): UseProductsResult {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<ProductsState>({
    status: "loading",
    products: [],
    error: null,
  });

  useEffect(() => {
    const controller = new AbortController();

    fetchProducts(controller.signal, endpoint)
      .then((products) => {
        if (controller.signal.aborted) return;
        setState({
          status: "success",
          products,
          error: null,
        });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        if (err instanceof DOMException && err.name === "AbortError") return;

        if (err instanceof ProductsApiError) {
          setState({
            status: "error",
            products: [],
            error: {
              message: err.message,
              kind: err.kind,
            },
          });
          return;
        }

        setState({
          status: "error",
          products: [],
          error: {
            message: "Something went wrong while loading the catalog.",
            kind: "unknown",
          },
        });
      });

    return () => {
      controller.abort();
    };
  }, [attempt, endpoint]);

  const retry = useCallback(() => {
    setState({
      status: "loading",
      products: [],
      error: null,
    });
    setAttempt((prev) => prev + 1);
  }, []);

  return {
    ...state,
    retry,
  };
}
