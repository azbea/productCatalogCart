import { formatCategoryLabel } from "@/lib/format/category";
import type { Product } from "@/types/product";

function item(
  input: Omit<Product, "categoryLabel">,
): Product {
  return {
    ...input,
    categoryLabel: formatCategoryLabel(input.category),
  };
}

/**
 * Temporary Stage 3 fixtures modeled on the DummyJSON products shape.
 * Deleted in Stage 4 when live API fetching is wired.
 */
export const FIXTURE_PRODUCTS: Product[] = [
  item({
    id: 1,
    title: "Essence Mascara Lash Princess",
    priceCents: 999,
    category: "beauty",
    brand: "Essence",
    rating: 4.94,
    stock: 5,
    availabilityStatus: "Low Stock",
    discountPercentage: 7.17,
    description:
      "Volumizing and lengthening mascara crafted for dramatic definition without clumping.",
    thumbnail:
      "https://cdn.dummyjson.com/product-images/beauty/essence-mascara-lash-princess/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/beauty/essence-mascara-lash-princess/1.webp",
    ],
  }),
  item({
    id: 2,
    title: "Eyeshadow Palette with Mirror",
    priceCents: 1999,
    category: "beauty",
    brand: "Glamour Beauty",
    rating: 3.28,
    stock: 44,
    availabilityStatus: "In Stock",
    discountPercentage: 5.5,
    description:
      "Versatile compact eyeshadow palette featuring matte and shimmer finishes with an integrated mirror.",
    thumbnail:
      "https://cdn.dummyjson.com/product-images/beauty/eyeshadow-palette-with-mirror/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/beauty/eyeshadow-palette-with-mirror/1.webp",
    ],
  }),
  item({
    id: 6,
    title: "Calvin Klein CK One",
    priceCents: 4999,
    category: "fragrances",
    brand: "Calvin Klein",
    rating: 4.85,
    stock: 17,
    availabilityStatus: "In Stock",
    description:
      "Crisp, citrus-driven unisex eau de toilette balancing green tea, bergamot, and clean musk.",
    thumbnail:
      "https://cdn.dummyjson.com/product-images/fragrances/calvin-klein-ck-one/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/fragrances/calvin-klein-ck-one/1.webp",
    ],
  }),
  item({
    id: 7,
    title: "Chanel Coco Noir Eau De",
    priceCents: 12999,
    category: "fragrances",
    brand: "Chanel",
    rating: 2.76,
    stock: 41,
    availabilityStatus: "In Stock",
    discountPercentage: 18.64,
    description:
      "Warm oriental fragrance pairing grapefruit and bergamot with rose, sandalwood, and tonka bean.",
    thumbnail:
      "https://cdn.dummyjson.com/product-images/fragrances/chanel-coco-noir-eau-de/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/fragrances/chanel-coco-noir-eau-de/1.webp",
    ],
  }),
  item({
    id: 8,
    title: "Dior J'adore",
    priceCents: 8999,
    category: "fragrances",
    brand: "Dior",
    rating: 3.31,
    stock: 91,
    availabilityStatus: "In Stock",
    discountPercentage: 17.44,
    description:
      "Luminous floral bouquet blending ylang-ylang, Damascus rose, and jasmine notes.",
    thumbnail:
      "https://cdn.dummyjson.com/product-images/fragrances/dior-j'adore/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/fragrances/dior-j'adore/1.webp",
    ],
  }),
  item({
    id: 11,
    title: "Annibale Colombo Bed",
    priceCents: 189999,
    category: "furniture",
    brand: "Annibale Colombo",
    rating: 4.14,
    stock: 47,
    availabilityStatus: "In Stock",
    description:
      "Hand-finished solid wood bed frame with subtle architectural proportions and warm upholstery.",
    thumbnail:
      "https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-bed/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-bed/1.webp",
    ],
  }),
  item({
    id: 12,
    title: "Annibale Colombo Sofa",
    priceCents: 249999,
    category: "furniture",
    brand: "Annibale Colombo",
    rating: 3.08,
    stock: 16,
    availabilityStatus: "In Stock",
    discountPercentage: 18.54,
    description:
      "Deep-seated three-person sofa upholstered in durable woven fabric over a kiln-dried timber frame.",
    thumbnail:
      "https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-sofa/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-sofa/1.webp",
    ],
  }),
  item({
    id: 13,
    title: "Bedside Table African Cherry",
    priceCents: 29999,
    category: "furniture",
    brand: "Furniture Co.",
    rating: 4.48,
    stock: 16,
    availabilityStatus: "In Stock",
    description:
      "Compact solid-wood nightstand finished in warm African cherry with twin soft-close drawers.",
    thumbnail:
      "https://cdn.dummyjson.com/product-images/furniture/bedside-table-african-cherry/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/furniture/bedside-table-african-cherry/1.webp",
    ],
  }),
  item({
    id: 14,
    title: "Knoll Saarinen Executive Conference Chair",
    priceCents: 49999,
    category: "furniture",
    brand: "Knoll",
    rating: 4.11,
    stock: 47,
    availabilityStatus: "In Stock",
    discountPercentage: 15.23,
    description:
      "Sculpted mid-century conference chair with contoured shell support and polished swivel base.",
    thumbnail:
      "https://cdn.dummyjson.com/product-images/furniture/knoll-saarinen-executive-conference-chair/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/furniture/knoll-saarinen-executive-conference-chair/1.webp",
    ],
  }),
  item({
    id: 16,
    title: "Apple",
    priceCents: 199,
    category: "groceries",
    rating: 2.96,
    stock: 9,
    availabilityStatus: "In Stock",
    description:
      "Crisp orchard-picked red apples suited for everyday snacking and baking.",
    thumbnail:
      "https://cdn.dummyjson.com/product-images/groceries/apple/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/groceries/apple/1.webp",
    ],
  }),
  item({
    id: 23,
    title: "Eggs",
    priceCents: 299,
    category: "groceries",
    rating: 4.46,
    stock: 10,
    availabilityStatus: "In Stock",
    description:
      "Fresh Grade A eggs packed in recyclable pulp cartons for kitchen staples.",
    thumbnail:
      "https://cdn.dummyjson.com/product-images/groceries/eggs/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/groceries/eggs/1.webp",
    ],
  }),
  item({
    id: 27,
    title: "Honey Jar",
    priceCents: 699,
    category: "groceries",
    rating: 3.5,
    stock: 25,
    availabilityStatus: "In Stock",
    description:
      "Pure golden wildflower honey jarred raw for tea, toast, and dressings.",
    thumbnail:
      "https://cdn.dummyjson.com/product-images/groceries/honey-jar/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/groceries/honey-jar/1.webp",
    ],
  }),
];
