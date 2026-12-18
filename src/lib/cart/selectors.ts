import type { CartItem } from "@/lib/cart/reducer";
import type { Product } from "@/types/product";

export interface CartLineModel {
  product: Product;
  quantity: number;
  lineTotalCents: number;
  atStockCap: boolean;
}

export function selectCartUnitCount(items: readonly CartItem[]): number {
  let total = 0;
  for (const item of items) {
    total += item.quantity;
  }
  return total;
}

export function selectItemQuantity(
  items: readonly CartItem[],
  productId: number,
): number {
  return items.find((item) => item.productId === productId)?.quantity ?? 0;
}

export function selectCartLines(
  items: readonly CartItem[],
  productById: ReadonlyMap<number, Product>,
): CartLineModel[] {
  const lines: CartLineModel[] = [];

  for (const item of items) {
    const product = productById.get(item.productId);
    if (!product || product.stock <= 0) continue;

    const quantity = Math.min(item.quantity, product.stock);
    if (quantity <= 0) continue;

    lines.push({
      product,
      quantity,
      lineTotalCents: product.priceCents * quantity,
      atStockCap: quantity >= product.stock,
    });
  }

  return lines;
}

export function selectCartSubtotalCents(
  lines: readonly CartLineModel[],
): number {
  let subtotal = 0;
  for (const line of lines) {
    subtotal += line.lineTotalCents;
  }
  return subtotal;
}
