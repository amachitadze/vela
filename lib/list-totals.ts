import type { ShoppingListItem } from "@/lib/store"

export interface StoreBasket {
  store: string
  /** Total for the items this store sells */
  total: number
  available: number
  /** Names of list items this store does not sell (not counted as €0) */
  missing: string[]
  complete: boolean
}

export interface ListTotals {
  /** One entry per store: what the whole list costs there */
  stores: StoreBasket[]
  /** Cheapest store that has every item, if any */
  cheapestComplete: StoreBasket | null
  /** Buying each item at its cheapest store */
  split: { total: number; storeCount: number }
  /** Total for the stores the user picked per item */
  selectedTotal: number
}

const priceAt = (item: ShoppingListItem, store: string) => item.prices.find((p) => p.store === store)?.price

export function computeListTotals(items: ShoppingListItem[]): ListTotals {
  const storeNames = [...new Set(items.flatMap((item) => item.prices.map((p) => p.store)))]

  const stores: StoreBasket[] = storeNames
    .map((store) => {
      let total = 0
      const missing: string[] = []
      for (const item of items) {
        const price = priceAt(item, store)
        if (price === undefined) missing.push(item.name)
        else total += price * item.quantity
      }
      return { store, total, available: items.length - missing.length, missing, complete: missing.length === 0 }
    })
    // Complete baskets first (cheapest first), then the ones missing the fewest items
    .sort((a, b) => Number(b.complete) - Number(a.complete) || b.available - a.available || a.total - b.total)

  const cheapestComplete = stores.find((s) => s.complete) ?? null

  const splitStores = new Set<string>()
  let splitTotal = 0
  for (const item of items) {
    if (item.prices.length === 0) continue
    const best = item.prices.reduce((min, p) => (p.price < min.price ? p : min), item.prices[0])
    splitStores.add(best.store)
    splitTotal += best.price * item.quantity
  }

  const selectedTotal = items.reduce((sum, item) => sum + (priceAt(item, item.selectedStore) ?? 0) * item.quantity, 0)

  return { stores, cheapestComplete, split: { total: splitTotal, storeCount: splitStores.size }, selectedTotal }
}
