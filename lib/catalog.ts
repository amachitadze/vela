import type { Product } from "@/lib/store"

/**
 * Demo product catalog — the single source of products for search, product
 * pages, deals and the shopping list until real price data is connected
 * (see docs/research/price-data-sources.md). All prices here are demo data.
 */

export interface CatalogReview {
  id: string
  user: string
  rating: number
  comment: string
  date: string
}

export interface CatalogProduct extends Omit<Product, "prices"> {
  prices: { store: string; price: number; originalPrice?: number; url?: string; updatedAt?: string; source?: string }[]
  nutriscore?: string
  description: string
  barcode: string
  brand?: string
  /** Pack size shown to users, e.g. "1 L", "500 g" */
  size: string
  nutritionInfo: NonNullable<Product["nutritionInfo"]>
  ingredients: string
  allergens: string
  yukaScore: number
  reviews: CatalogReview[]
  averageRating: number
}

const img = "/placeholder.svg?height=400&width=400"

export const catalog: CatalogProduct[] = [
  {
    id: "1",
    name: "Olive Oil Extra Virgin",
    description:
      "Premium Spanish extra virgin olive oil, cold-pressed from the finest olives grown in Andalusia. Perfect for cooking, dressing salads, or as a dip for fresh bread.",
    image: img,
    barcode: "8410179001234",
    size: "1 L",
    category: "oils",
    prices: [
      { store: "Mercadona", price: 6.49, originalPrice: 8.99 },
      { store: "Lidl", price: 6.99 },
      { store: "Carrefour", price: 7.25 },
      { store: "Dia", price: 7.49 },
      { store: "Alcampo", price: 6.89 },
    ],
    nutritionInfo: { calories: 884, fat: 100, carbs: 0, protein: 0, salt: 0 },
    ingredients: "100% Extra Virgin Olive Oil",
    allergens: "None",
    yukaScore: 85,
    reviews: [
      { id: "r1", user: "Maria G.", rating: 5, comment: "Excellent quality olive oil, great flavor!", date: "2023-03-15" },
      { id: "r2", user: "Carlos P.", rating: 4, comment: "Good value for the price, I use it daily.", date: "2023-02-28" },
    ],
    averageRating: 4.5,
  },
  {
    id: "2",
    name: "Fresh Avocados (Pack of 4)",
    description: "Ripe and ready-to-eat avocados. Rich in healthy fats and perfect for guacamole, salads, or as a snack.",
    image: img,
    barcode: "8410179002231",
    size: "4 units",
    category: "fruits",
    prices: [
      { store: "Mercadona", price: 3.99 },
      { store: "Lidl", price: 3.49, originalPrice: 4.99 },
      { store: "Carrefour", price: 4.25 },
      { store: "Dia", price: 4.49 },
    ],
    nutritionInfo: { calories: 160, fat: 15, carbs: 9, protein: 2, salt: 0.01 },
    ingredients: "Avocados",
    allergens: "None",
    yukaScore: 92,
    reviews: [],
    averageRating: 0,
  },
  {
    id: "3",
    name: "Serrano Ham (100g)",
    description: "Thinly sliced Spanish cured Serrano ham, aged for a minimum of 12 months.",
    image: img,
    barcode: "8410179003238",
    size: "100 g",
    category: "meat",
    prices: [
      { store: "Mercadona", price: 6.49 },
      { store: "Lidl", price: 6.99 },
      { store: "Carrefour", price: 5.99, originalPrice: 7.99 },
      { store: "Alcampo", price: 6.29 },
    ],
    nutritionInfo: { calories: 241, fat: 13, carbs: 0.5, protein: 30, salt: 4.8 },
    ingredients: "Pork leg, salt, preservatives (E-250, E-252)",
    allergens: "None",
    yukaScore: 38,
    reviews: [],
    averageRating: 0,
  },
  {
    id: "4",
    name: "Spanish Manchego Cheese",
    description: "Cured Manchego cheese made from sheep's milk in La Mancha.",
    image: img,
    barcode: "8410179004235",
    size: "250 g",
    category: "dairy",
    prices: [
      { store: "Mercadona", price: 10.99 },
      { store: "Lidl", price: 11.49 },
      { store: "Carrefour", price: 9.99, originalPrice: 12.99 },
      { store: "Dia", price: 10.79 },
    ],
    nutritionInfo: { calories: 392, fat: 32, carbs: 0.5, protein: 26, salt: 1.6 },
    ingredients: "Pasteurised sheep's milk, salt, rennet, lactic ferments",
    allergens: "Milk",
    yukaScore: 45,
    reviews: [],
    averageRating: 0,
  },
  {
    id: "5",
    name: "Organic Milk (1L)",
    description: "Organic semi-skimmed cow's milk from Spanish farms.",
    image: img,
    barcode: "8410179005232",
    brand: "danone",
    size: "1 L",
    category: "dairy",
    prices: [
      { store: "Mercadona", price: 1.29 },
      { store: "Lidl", price: 1.19, originalPrice: 1.49 },
      { store: "Carrefour", price: 1.35 },
      { store: "Dia", price: 1.25 },
      { store: "Alcampo", price: 1.22 },
    ],
    nutritionInfo: { calories: 46, fat: 1.6, carbs: 4.8, protein: 3.1, salt: 0.1 },
    ingredients: "Organic semi-skimmed milk",
    allergens: "Milk",
    yukaScore: 80,
    reviews: [],
    averageRating: 0,
  },
  {
    id: "6",
    name: "Fresh Baguette",
    description: "Freshly baked crusty baguette, baked in store every morning.",
    image: img,
    barcode: "8410179006239",
    size: "250 g",
    category: "bakery",
    prices: [
      { store: "Mercadona", price: 0.89, originalPrice: 1.19 },
      { store: "Lidl", price: 0.79 },
      { store: "Carrefour", price: 0.95 },
      { store: "Dia", price: 0.85 },
    ],
    nutritionInfo: { calories: 270, fat: 1.5, carbs: 55, protein: 9, salt: 1.3 },
    ingredients: "Wheat flour, water, salt, yeast",
    allergens: "Gluten",
    yukaScore: 62,
    reviews: [],
    averageRating: 0,
  },
  {
    id: "7",
    name: "Vine Tomatoes (1kg)",
    description: "Ripe vine tomatoes grown in Almería.",
    image: img,
    barcode: "8410179007236",
    size: "1 kg",
    category: "vegetables",
    prices: [
      { store: "Mercadona", price: 2.39 },
      { store: "Lidl", price: 2.19 },
      { store: "Carrefour", price: 2.59, originalPrice: 2.99 },
      { store: "Alcampo", price: 2.29 },
    ],
    nutritionInfo: { calories: 18, fat: 0.2, carbs: 3.9, protein: 0.9, salt: 0.01 },
    ingredients: "Tomatoes",
    allergens: "None",
    yukaScore: 100,
    reviews: [],
    averageRating: 0,
  },
  {
    id: "8",
    name: "Fresh Salmon Fillets (2 pcs)",
    description: "Skin-on Atlantic salmon fillets, ready to cook.",
    image: img,
    barcode: "8410179008233",
    size: "250 g",
    category: "fish",
    prices: [
      { store: "Mercadona", price: 5.49 },
      { store: "Lidl", price: 4.99, originalPrice: 5.99 },
      { store: "Carrefour", price: 5.75 },
      { store: "Dia", price: 5.29 },
    ],
    nutritionInfo: { calories: 208, fat: 13, carbs: 0, protein: 20, salt: 0.1 },
    ingredients: "Atlantic salmon (Salmo salar)",
    allergens: "Fish",
    yukaScore: 88,
    reviews: [],
    averageRating: 0,
  },
  {
    id: "9",
    name: "Orange Juice (1L)",
    description: "100% squeezed orange juice, not from concentrate.",
    image: img,
    barcode: "8410179009230",
    size: "1 L",
    category: "drinks",
    prices: [
      { store: "Mercadona", price: 1.95 },
      { store: "Lidl", price: 1.79 },
      { store: "Carrefour", price: 2.15, originalPrice: 2.49 },
      { store: "Dia", price: 1.99 },
      { store: "Alcampo", price: 1.89 },
    ],
    nutritionInfo: { calories: 45, fat: 0.1, carbs: 10, protein: 0.7, salt: 0 },
    ingredients: "Orange juice",
    allergens: "None",
    yukaScore: 55,
    reviews: [],
    averageRating: 0,
  },
  {
    id: "10",
    name: "Free-Range Eggs (12)",
    description: "Dozen large free-range eggs from Spanish farms.",
    image: img,
    barcode: "8410179010236",
    size: "12 units",
    category: "eggs",
    prices: [
      { store: "Mercadona", price: 2.85 },
      { store: "Lidl", price: 2.69 },
      { store: "Carrefour", price: 2.99 },
      { store: "Alcampo", price: 2.75, originalPrice: 3.15 },
    ],
    nutritionInfo: { calories: 143, fat: 9.5, carbs: 0.7, protein: 12.6, salt: 0.36 },
    ingredients: "Free-range eggs",
    allergens: "Eggs",
    yukaScore: 90,
    reviews: [],
    averageRating: 0,
  },
  {
    id: "11",
    name: "Rioja Red Wine Crianza (75cl)",
    description: "Tempranillo red wine aged 12 months in oak, D.O.Ca. Rioja.",
    image: img,
    barcode: "8410179011233",
    size: "75 cl",
    category: "wine",
    prices: [
      { store: "Mercadona", price: 4.95 },
      { store: "Carrefour", price: 5.49, originalPrice: 6.29 },
      { store: "Dia", price: 5.25 },
      { store: "Alcampo", price: 4.79 },
    ],
    nutritionInfo: { calories: 85, fat: 0, carbs: 2.6, protein: 0.1, salt: 0 },
    ingredients: "Grapes, contains sulphites",
    allergens: "Sulphites",
    yukaScore: 20,
    reviews: [],
    averageRating: 0,
  },
  {
    id: "12",
    name: "Chicken Breast Fillets (500g)",
    description: "Fresh skinless chicken breast fillets.",
    image: img,
    barcode: "8410179012230",
    size: "500 g",
    category: "meat",
    prices: [
      { store: "Mercadona", price: 3.95 },
      { store: "Lidl", price: 3.79 },
      { store: "Carrefour", price: 4.29 },
      { store: "Dia", price: 3.99, originalPrice: 4.49 },
      { store: "Alcampo", price: 3.85 },
    ],
    nutritionInfo: { calories: 110, fat: 1.2, carbs: 0, protein: 24, salt: 0.15 },
    ingredients: "Chicken breast",
    allergens: "None",
    yukaScore: 86,
    reviews: [],
    averageRating: 0,
  },
]

/** Stores that appear in the demo data (for filters and list totals). */
export const STORES = ["Mercadona", "Lidl", "Carrefour", "Dia", "Alcampo"] as const

export function getProductById(
  id: string | undefined | null,
  source: CatalogProduct[] = catalog,
): CatalogProduct | undefined {
  if (!id) return undefined
  return source.find((p) => p.id === id)
}

export function lowestPrice(product: Pick<Product, "prices">): number {
  return Math.min(...product.prices.map((p) => p.price))
}

export interface CatalogQuery {
  q?: string
  categories?: string[]
  /** Store ids or names, case-insensitive */
  stores?: string[]
  brands?: string[]
  minPrice?: number
  maxPrice?: number
  sort?: string
}

/**
 * Filters the catalog. When stores are given, only those stores' prices are
 * kept and products sold in none of them are dropped. Price range and price
 * sorting use the lowest remaining price.
 */
export function searchCatalog(query: CatalogQuery, source: CatalogProduct[] = catalog): CatalogProduct[] {
  const q = query.q?.trim().toLowerCase()
  const cats = (query.categories ?? []).filter(Boolean)
  const stores = (query.stores ?? []).map((s) => s.toLowerCase())
  const brands = (query.brands ?? []).map((b) => b.toLowerCase())

  let results = source
    .filter(
      (p) =>
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.includes(q) ||
        (p.brand ?? "").toLowerCase().includes(q),
    )
    .filter((p) => cats.length === 0 || cats.includes(p.category))
    .filter((p) => brands.length === 0 || (p.brand !== undefined && brands.includes(p.brand)))
    .map((p) =>
      stores.length === 0 ? p : { ...p, prices: p.prices.filter((pr) => stores.includes(pr.store.toLowerCase())) },
    )
    // Without a store filter, products with no prices yet still show ("No prices yet")
    .filter((p) => stores.length === 0 || p.prices.length > 0)

  if (query.minPrice !== undefined && !Number.isNaN(query.minPrice)) {
    results = results.filter((p) => lowestPrice(p) >= query.minPrice!)
  }
  if (query.maxPrice !== undefined && !Number.isNaN(query.maxPrice)) {
    results = results.filter((p) => lowestPrice(p) <= query.maxPrice!)
  }

  if (query.sort === "price-asc") results = [...results].sort((a, b) => lowestPrice(a) - lowestPrice(b))
  if (query.sort === "price-desc") results = [...results].sort((a, b) => lowestPrice(b) - lowestPrice(a))
  if (query.sort === "popularity") results = [...results].sort((a, b) => b.reviews.length - a.reviews.length)

  return results
}
