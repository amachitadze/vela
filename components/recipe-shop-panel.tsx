"use client"

import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useMemo, useState } from "react"
import { Check, Megaphone, ShoppingCart, Store, Zap } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useToast } from "@/components/ui/use-toast"
import { useAppStore } from "@/lib/store"
import { useCatalog } from "@/components/catalog-provider"
import { activeFor, resolveProduct, usePromoStore } from "@/lib/promo-store"

/** A recipe ingredient matched to a catalog product (or a bare suggestion without a product). */
export interface RecipeShopItem {
  id: string
  name: string
  image?: string
  price: number | null
  store: string | null
  url: string
  product: { id: string; prices: { store: string; price: number }[] } | null
}

const eur = (n: number) => `€${n.toFixed(2)}`

/**
 * "Shop this recipe": tick what you already have, see what the rest costs (per serving, and at the
 * cheapest single store), then add the missing items to the list or go straight to the list to buy.
 */
export default function RecipeShopPanel({ items, servings }: { items: RecipeShopItem[]; servings?: number }) {
  const router = useRouter()
  const { toast } = useToast()
  const { addToShoppingList } = useAppStore()
  const [have, setHave] = useState<Set<string>>(new Set())

  // Sponsored slot: a store paying to be the suggestion for an ingredient this recipe actually uses
  const { products } = useCatalog()
  const campaigns = usePromoStore((s) => s.live)
  const loadLive = usePromoStore((s) => s.loadLive)
  const track = usePromoStore((s) => s.track)
  useEffect(() => {
    void loadLive()
  }, [loadLive])
  const sponsored = useMemo(() => {
    // The same product can exist twice in the catalog (different spelling), so match by id or by name
    const ids = new Set(items.map((i) => i.product?.id).filter(Boolean))
    const names = new Set(items.filter((i) => i.product).map((i) => i.name.trim().toLowerCase()))
    for (const c of activeFor(campaigns, "recipe_slot")) {
      const product = resolveProduct(c, products)
      if (product && (ids.has(product.id) || names.has(product.name.trim().toLowerCase()))) return { campaign: c, product }
    }
    return null
  }, [campaigns, products, items])
  const sponsoredId = sponsored?.campaign.id
  useEffect(() => {
    if (sponsoredId) track(sponsoredId, "impression")
  }, [sponsoredId, track])

  const toggle = (id: string) =>
    setHave((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  const calc = useMemo(() => {
    const missing = items.filter((i) => !have.has(i.id) && i.product)
    const priced = missing.filter((i) => i.product!.prices.length > 0)
    const unpriced = missing.length - priced.length

    // Each item at its cheapest store
    const splitTotal = priced.reduce((s, i) => s + Math.min(...i.product!.prices.map((p) => p.price)), 0)

    // Whole basket at one store (only stores that sell every priced item)
    const storeNames = [...new Set(priced.flatMap((i) => i.product!.prices.map((p) => p.store)))]
    const baskets = storeNames
      .map((store) => {
        const prices = priced.map((i) => i.product!.prices.find((p) => p.store === store)?.price)
        return prices.every((p) => p !== undefined)
          ? { store, total: (prices as number[]).reduce((a, b) => a + b, 0) }
          : null
      })
      .filter((b): b is { store: string; total: number } => b !== null)
      .sort((a, b) => a.total - b.total)

    const cheapestStore = baskets[0] ?? null
    const priciest = baskets.length > 1 ? baskets[baskets.length - 1] : null
    return { missing, priced, unpriced, splitTotal, cheapestStore, saving: cheapestStore && priciest ? priciest.total - cheapestStore.total : 0 }
  }, [items, have])

  const addMissing = () => {
    if (calc.missing.length === 0) {
      toast({ title: "Nothing to add", description: "You marked every ingredient as already at home." })
      return false
    }
    // One store for everything when a single store sells it all, otherwise each item at its cheapest
    calc.missing.forEach((i) => addToShoppingList(i.product as any, 1, calc.cheapestStore?.store))
    toast({
      title: "Ingredients added",
      description: calc.cheapestStore
        ? `${calc.missing.length} item${calc.missing.length === 1 ? "" : "s"} added, all from ${calc.cheapestStore.store}.`
        : `${calc.missing.length} item${calc.missing.length === 1 ? "" : "s"} added at their best prices.`,
    })
    return true
  }

  const buyNow = () => {
    if (addMissing()) router.push("/list")
  }

  const perServing = servings && servings > 0 && calc.priced.length ? calc.splitTotal / servings : null

  return (
    <>
      <div className="mb-6 rounded-3xl border border-border/70 bg-white p-5 shadow-soft sm:p-6" id="shop-recipe">
        <div className="mb-1 flex items-center justify-between gap-2">
          <h3 className="text-lg font-bold">Shop this recipe</h3>
          <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700 ring-1 ring-green-100">
            {calc.missing.length} to buy
          </span>
        </div>
        <p className="mb-4 text-sm text-muted-foreground">Tick what you already have — we only price the rest.</p>

        {sponsored && (
          <div className="mb-4 flex items-center gap-3 rounded-2xl border border-yellow-300/70 bg-yellow-50 p-3">
            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-white ring-1 ring-border/60">
              <Image src={sponsored.product.image || "/placeholder.svg"} alt="" fill sizes="48px" className="object-contain p-1" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-yellow-900">
                <Megaphone className="h-3 w-3" aria-hidden="true" /> Sponsored · {sponsored.campaign.store}
              </p>
              <p className="line-clamp-2 text-sm font-semibold leading-snug">{sponsored.product.name}</p>
              {sponsored.campaign.offerText && <p className="line-clamp-2 text-xs text-yellow-900">{sponsored.campaign.offerText}</p>}
            </div>
            <Button
              size="sm"
              variant="outline"
              className="shrink-0 bg-white"
              onClick={() => {
                addToShoppingList(sponsored.product as any, 1, sponsored.campaign.store)
                track(sponsored.campaign.id, "click")
                track(sponsored.campaign.id, "cart")
                toast({ title: "Added to your list", description: `${sponsored.product.name} from ${sponsored.campaign.store}.` })
              }}
            >
              <ShoppingCart className="mr-1 h-4 w-4" aria-hidden="true" />
              Add
            </Button>
          </div>
        )}

        {items.length === 0 && <p className="text-sm text-muted-foreground">No matching products in the catalog yet.</p>}

        <ul className="space-y-1">
          {items.map((item) => {
            const owned = have.has(item.id)
            return (
              <li key={item.id} className="flex items-center gap-2 rounded-2xl p-1.5">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={owned}
                  aria-label={owned ? `Mark ${item.name} as needed` : `I already have ${item.name}`}
                  onClick={() => toggle(item.id)}
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    owned ? "border-green-600 bg-green-600 text-white" : "border-border bg-white"
                  }`}
                >
                  {owned && <Check className="h-4 w-4" aria-hidden="true" />}
                </button>
                <Link
                  href={item.url}
                  className={`flex min-w-0 flex-1 items-center gap-3 rounded-xl p-1 transition-colors hover:bg-green-50 ${owned ? "opacity-50" : ""}`}
                >
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-white ring-1 ring-border/60">
                    <Image src={item.image || "/placeholder.svg"} alt="" fill sizes="48px" className="object-contain p-1" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className={`truncate text-sm font-medium ${owned ? "line-through" : ""}`}>{item.name}</p>
                    {item.price != null ? (
                      <p className="text-sm font-bold text-green-700">
                        {eur(item.price)}
                        {item.store && <span className="ml-1 text-xs font-normal text-muted-foreground">at {item.store}</span>}
                      </p>
                    ) : (
                      <p className="text-xs text-muted-foreground">No price yet</p>
                    )}
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>

        {calc.priced.length > 0 && (
          <div className="mt-4 space-y-2 rounded-2xl bg-green-50 p-4 ring-1 ring-green-100">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-muted-foreground">Missing items, best prices</span>
              <span className="text-xl font-bold text-green-800">{eur(calc.splitTotal)}</span>
            </div>
            {perServing != null && (
              <div className="flex items-baseline justify-between text-sm">
                <span className="text-muted-foreground">Per serving ({servings})</span>
                <span className="font-semibold">{eur(perServing)}</span>
              </div>
            )}
            {calc.cheapestStore && (
              <div className="flex items-start gap-2 border-t border-green-100 pt-2 text-sm">
                <Store className="mt-0.5 h-4 w-4 shrink-0 text-green-700" aria-hidden="true" />
                <span>
                  All in one trip: <strong>{calc.cheapestStore.store}</strong> for {eur(calc.cheapestStore.total)}
                  {calc.saving > 0.005 && <span className="text-green-700"> — saves {eur(calc.saving)} vs the priciest store</span>}
                </span>
              </div>
            )}
            {calc.unpriced > 0 && (
              <p className="text-xs text-muted-foreground">
                {calc.unpriced} item{calc.unpriced === 1 ? " has" : "s have"} no price yet and {calc.unpriced === 1 ? "isn't" : "aren't"} counted.
              </p>
            )}
          </div>
        )}

        <div className="mt-4 grid gap-2">
          <Button size="lg" className="w-full" onClick={buyNow} disabled={calc.missing.length === 0}>
            <Zap className="mr-2 h-4 w-4" aria-hidden="true" />
            Buy missing items{calc.priced.length > 0 ? ` · ${eur(calc.cheapestStore?.total ?? calc.splitTotal)}` : ""}
          </Button>
          <Button size="lg" variant="outline" className="w-full" onClick={addMissing} disabled={calc.missing.length === 0}>
            <ShoppingCart className="mr-2 h-4 w-4" aria-hidden="true" />
            Add to my list
          </Button>
        </div>
      </div>

      {/* Phones: the panel sits far down the page, so keep the one-click action in reach */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-white/95 p-3 shadow-[0_-8px_24px_-12px_rgb(16_24_40/0.25)] backdrop-blur lg:hidden">
        <div className="container mx-auto flex items-center gap-3 px-1">
          <div className="min-w-0 flex-1">
            <p className="text-xs text-muted-foreground">{calc.missing.length} to buy</p>
            <p className="text-lg font-bold leading-tight text-green-800">
              {calc.priced.length > 0 ? eur(calc.cheapestStore?.total ?? calc.splitTotal) : "—"}
            </p>
          </div>
          <Button onClick={buyNow} disabled={calc.missing.length === 0} className="shrink-0">
            <Zap className="mr-2 h-4 w-4" aria-hidden="true" />
            Buy missing
          </Button>
        </div>
      </div>
    </>
  )
}
