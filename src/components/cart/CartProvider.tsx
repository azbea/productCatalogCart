"use client";

import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  cartReducer,
  INITIAL_CART_STATE,
  type CartItem,
} from "@/lib/cart/reducer";
import { selectCartUnitCount, selectItemQuantity } from "@/lib/cart/selectors";
import {
  CART_STORAGE_KEY,
  parseStoredCart,
  readCartFromStorage,
  writeCartToStorage,
} from "@/lib/cart/storage";
import type { Product } from "@/types/product";

export interface CartContextValue {
  items: readonly CartItem[];
  hydrated: boolean;
  unitCount: number;
  addItem: (product: Product, amount?: number) => void;
  incrementItem: (productId: number, maxStock: number) => void;
  decrementItem: (productId: number) => void;
  removeItem: (productId: number) => void;
  clearCart: () => void;
  reconcileWithProducts: (products: readonly Product[]) => void;
  getItemQuantity: (productId: number) => number;
}

export const CartContext = createContext<CartContextValue | null>(null);

const emptySubscribe = () => () => {};

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, INITIAL_CART_STATE);
  const hydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const hasRestoredRef = useRef(false);

  // Restore cart strictly post-mount to keep SSR and initial client markup identical.
  useEffect(() => {
    const restored = readCartFromStorage();
    hasRestoredRef.current = true;
    if (restored.length > 0) {
      dispatch({ type: "SET_ITEMS", items: restored });
    }
  }, []);

  // Persist changes only after restore completes so initial empty state never overwrites storage.
  useEffect(() => {
    if (!hydrated || !hasRestoredRef.current) return;
    writeCartToStorage(state.items);
  }, [hydrated, state.items]);

  // Cross-tab synchronization via the storage event.
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== CART_STORAGE_KEY) return;
      const incoming = parseStoredCart(event.newValue);
      dispatch({ type: "SET_ITEMS", items: incoming });
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const unitCount = useMemo(
    () => selectCartUnitCount(state.items),
    [state.items],
  );

  const addItem = useCallback((product: Product, amount = 1) => {
    dispatch({
      type: "ADD",
      productId: product.id,
      maxStock: product.stock,
      amount,
    });
  }, []);

  const incrementItem = useCallback((productId: number, maxStock: number) => {
    dispatch({ type: "INCREMENT", productId, maxStock });
  }, []);

  const decrementItem = useCallback((productId: number) => {
    dispatch({ type: "DECREMENT", productId });
  }, []);

  const removeItem = useCallback((productId: number) => {
    dispatch({ type: "REMOVE", productId });
  }, []);

  const clearCart = useCallback(() => {
    dispatch({ type: "CLEAR" });
  }, []);

  const reconcileWithProducts = useCallback(
    (products: readonly Product[]) => {
      const map = new Map(products.map((product) => [product.id, product]));
      dispatch({ type: "RECONCILE", productById: map });
    },
    [],
  );

  const getItemQuantity = useCallback(
    (productId: number) => selectItemQuantity(state.items, productId),
    [state.items],
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items: state.items,
      hydrated,
      unitCount,
      addItem,
      incrementItem,
      decrementItem,
      removeItem,
      clearCart,
      reconcileWithProducts,
      getItemQuantity,
    }),
    [
      state.items,
      hydrated,
      unitCount,
      addItem,
      incrementItem,
      decrementItem,
      removeItem,
      clearCart,
      reconcileWithProducts,
      getItemQuantity,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
