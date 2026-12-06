"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useMemo, useRef } from "react"
import { Megaphone, ShoppingCart } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useToast } from "@/components/ui/use-toast"
import { useCatalog } from "@/components/catalog-provider"
import { useAppStore } from "@/lib/store"
import { activeFor, resolveProduct, usePromoStore } from "@/lib/promo-store"
import type { CatalogProduct } from "@/lib/catalog"

/**
 * A paid placement at the top of the search results. It only appears when the promoted product is one of the
 * results the shopper is already looking at, is clearly labelled, and never changes how results are ranked.
 */
export default function SponsoredProduct({ results }: { results: CatalogProduct[] }) {
  const { toast } = useToast()
  const { products } = useCatalog()
  const { addToShoppingList } = useAppStore()
  const campaigns = usePromoStore((s) => s.live)
  const loadLive = usePromoStore((s) => s.loadLive)
  const track = usePromoStore((s) => s.track)
  const seen = useRef<string | null>(null)

  useEffect(() => {
    void loadLive()
  }, [loadLive])

  const hit = useMemo(() => {
    const ids = new Set(results.map((r) => r.id))
    for (const c of activeFor(campaigns, "search_top")) {
      const product = resolveProduct(c, products)
      if (product && ids.has(product.id)) return { campaign: c, product }
    }
    return null
  }, [campaigns, products, results])

  useEffect(() => {
    if (hit && seen.current !== hit.campaign.id) {
      seen.current = hit.campaign.id
      track(hit.campaign.id, "impression")
    }
  }, [hit, track])

  if (!hit) return null
  const { campaign, product } = hit
  const price = product.prices.find((p) => p.store === campaign.store)?.price

  return (
    <aside
      aria-label="Sponsored result"
      className="mb-4 rounded-3xl border border-yellow-300/70 bg-gradient-to-br from-yellow-50 to-white p-4 shadow-soft sm:p-5"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-yellow-200 px-2.5 py-1 text-xs font-bold text-yellow-950">
          <Megaphone className="h-3 w-3" aria-hidden="true" />
          Sponsored · {campaign.store}
        </span>
        <span className="text-xs text-muted-foreground">Paid placement. Prices below are not ranked by it.</span>
      </div>
      <div className="flex items-center gap-4">
        <Link
          href={`/product/${product.id}`}
          onClick={() => track(campaign.id, "click")}
          className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-white ring-1 ring-border/60"
          aria-label={`View ${product.name}`}
          tabIndex={-1}
        >
          <Image src={product.image || "/placeholder.svg"} alt="" fill sizes="80px" className="object-contain p-2" />
        </Link>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-bold">
            <Link href={`/product/${product.id}`} onClick={() => track(campaign.id, "click")} className="hover:text-primary">
              {product.name}
            </Link>
          </h3>
          {campaign.offerText && <p className="text-sm text-yellow-900">{campaign.offerText}</p>}
          <p className="text-sm text-muted-foreground">
            {price != null ? (
              <>
                <span className="font-bold text-foreground">€{price.toFixed(2)}</span> at {campaign.store}
              </>
            ) : (
              "Compare prices in all stores"
            )}
          </p>
        </div>
        <Button
          size="sm"
          className="shrink-0"
          onClick={() => {
            addToShoppingList(product as any, 1, price != null ? campaign.store : undefined)
            track(campaign.id, "cart")
            toast({ title: "Added to shopping list", description: `${product.name} has been added to your shopping list.` })
          }}
        >
          <ShoppingCart className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Add to List</span>
          <span className="sr-only sm:hidden">Add {product.name} to list</span>
        </Button>
      </div>
    </aside>
  )
}
