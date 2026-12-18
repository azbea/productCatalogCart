"use client";

import {
  createContext,
  useCallback,
  useMemo,
  useReducer,
  type ReactNode,
} from "react";
import {
  cartReducer,
  INITIAL_CART_STATE,
  type CartItem,
} from "@/lib/cart/reducer";
import { selectCartUnitCount, selectItemQuantity } from "@/lib/cart/selectors";
import type { Product } from "@/types/product";

export interface CartContextValue {
  items: readonly CartItem[];
  unitCount: number;
  addItem: (product: Product, amount?: number) => void;
  incrementItem: (productId: number, maxStock: number) => void;
  decrementItem: (productId: number) => void;
  removeItem: (productId: number) => void;
  clearCart: () => void;
  getItemQuantity: (productId: number) => number;
}

export const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, INITIAL_CART_STATE);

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

  const getItemQuantity = useCallback(
    (productId: number) => selectItemQuantity(state.items, productId),
    [state.items],
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items: state.items,
      unitCount,
      addItem,
      incrementItem,
      decrementItem,
      removeItem,
      clearCart,
      getItemQuantity,
    }),
    [
      state.items,
      unitCount,
      addItem,
      incrementItem,
      decrementItem,
      removeItem,
      clearCart,
      getItemQuantity,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
