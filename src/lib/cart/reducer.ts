export interface CartItem {
  productId: number;
  quantity: number;
}

export interface CartState {
  items: CartItem[];
}

export type CartAction =
  | {
      type: "ADD";
      productId: number;
      maxStock: number;
      amount?: number;
    }
  | {
      type: "INCREMENT";
      productId: number;
      maxStock: number;
    }
  | {
      type: "DECREMENT";
      productId: number;
    }
  | {
      type: "REMOVE";
      productId: number;
    }
  | {
      type: "CLEAR";
    };

export const INITIAL_CART_STATE: CartState = {
  items: [],
};

function clampStock(maxStock: number): number {
  if (!Number.isFinite(maxStock) || maxStock <= 0) return 0;
  return Math.floor(maxStock);
}

export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "ADD": {
      const stock = clampStock(action.maxStock);
      if (stock === 0 || !Number.isInteger(action.productId) || action.productId <= 0) {
        return state;
      }

      const amount = Math.max(1, Math.floor(action.amount ?? 1));
      const existing = state.items.find(
        (item) => item.productId === action.productId,
      );

      if (!existing) {
        return {
          items: [
            ...state.items,
            {
              productId: action.productId,
              quantity: Math.min(amount, stock),
            },
          ],
        };
      }

      const nextQty = Math.min(existing.quantity + amount, stock);
      if (nextQty === existing.quantity) return state;

      return {
        items: state.items.map((item) =>
          item.productId === action.productId
            ? { ...item, quantity: nextQty }
            : item,
        ),
      };
    }

    case "INCREMENT": {
      const stock = clampStock(action.maxStock);
      const existing = state.items.find(
        (item) => item.productId === action.productId,
      );
      if (!existing || existing.quantity >= stock) return state;

      return {
        items: state.items.map((item) =>
          item.productId === action.productId
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        ),
      };
    }

    case "DECREMENT": {
      const existing = state.items.find(
        (item) => item.productId === action.productId,
      );
      if (!existing) return state;

      if (existing.quantity <= 1) {
        return {
          items: state.items.filter(
            (item) => item.productId !== action.productId,
          ),
        };
      }

      return {
        items: state.items.map((item) =>
          item.productId === action.productId
            ? { ...item, quantity: item.quantity - 1 }
            : item,
        ),
      };
    }

    case "REMOVE": {
      if (!state.items.some((item) => item.productId === action.productId)) {
        return state;
      }
      return {
        items: state.items.filter(
          (item) => item.productId !== action.productId,
        ),
      };
    }

    case "CLEAR": {
      if (state.items.length === 0) return state;
      return INITIAL_CART_STATE;
    }
  }
}
