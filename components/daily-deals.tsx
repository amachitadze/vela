"use client"

import { useMemo } from "react"
import Link from "next/link"
import Image from "next/image"
import { Tag } from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import type { CatalogProduct } from "@/lib/catalog"
import { useCatalog } from "@/components/catalog-provider"

// Deals = store prices that have a higher "before offer" price, biggest discount first
const DEMO_EXPIRES_IN = ["2 days", "1 day", "3 days", "2 days"]

function buildDeals(products: CatalogProduct[], isDemo: boolean) {
  return products
    .flatMap((product) =>
      product.prices
        .filter((p) => p.originalPrice !== undefined && p.originalPrice > p.price)
        .map((p) => ({
          id: product.id,
          title: product.name,
          image: product.image,
          originalPrice: p.originalPrice as number,
          discountPrice: p.price,
          discount: Math.round((1 - p.price / (p.originalPrice as number)) * 100),
          store: p.store,
          updatedAt: p.updatedAt,
        })),
    )
    .sort((x, y) => y.discount - x.discount)
    .slice(0, 4)
    .map((deal, i) => ({
      ...deal,
      // Only the demo catalog gets a sample expiry; real offers show when they were updated
      note: isDemo
        ? "Expires in " + DEMO_EXPIRES_IN[i % DEMO_EXPIRES_IN.length]
        : deal.updatedAt
          ? "Updated " + new Date(deal.updatedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })
          : "",
    }))
}

// DEMO DATA — when stores haven't published offers yet, show sample discounts on real,
// priced products so the section is never empty in the demo. Replace with real offers before launch.
function demoDeals(products: CatalogProduct[]) {
  const priced = products.filter((p) => p.prices.length > 0 && p.image)
  const pct = [25, 20, 18, 15, 12, 30]
  return priced
    .map((product, i) => {
      const cheapest = product.prices.reduce((a, b) => (b.price < a.price ? b : a))
      const discount = pct[i % pct.length]
      return {
        id: product.id,
        title: product.name,
        image: product.image,
        originalPrice: Math.round((cheapest.price / (1 - discount / 100)) * 100) / 100,
        discountPrice: cheapest.price,
        discount,
        store: cheapest.store,
        updatedAt: undefined,
        note: "Expires in " + DEMO_EXPIRES_IN[i % DEMO_EXPIRES_IN.length],
      }
    })
    .slice(0, 4)
}

export default function DailyDeals() {
  const { products, source } = useCatalog()
  const deals = useMemo(() => {
    const real = buildDeals(products, source !== "database")
    return real.length > 0 ? real : demoDeals(products)
  }, [products, source])

  if (source !== "loading" && deals.length === 0) {
    return <p className="text-muted-foreground">No offers right now. Stores add them from their partner area.</p>
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
      {deals.map((deal) => (
        <Link key={deal.id} href={`/product/${deal.id}`} className="group rounded-xl">
          <Card className="flex h-full flex-col overflow-hidden p-2 transition-all duration-200 group-hover:-translate-y-1 group-hover:shadow-card-hover">
            <div className="relative overflow-hidden rounded-xl bg-muted/70">
              <Badge className="absolute left-2 top-2 z-10 rounded-full border-transparent bg-accent px-2 font-bold text-accent-foreground shadow-sm hover:bg-accent">
                -{deal.discount}%
              </Badge>
              <Image
                src={deal.image || "/placeholder.svg"}
                alt={deal.title}
                width={240}
                height={240}
                className="h-32 w-full object-contain p-3 mix-blend-multiply transition-transform duration-300 group-hover:scale-105 sm:h-44"
              />
            </div>
            <CardContent className="flex flex-1 flex-col p-2 pt-3 sm:p-3">
              <h3 className="mb-2 line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-5">
                {deal.title}
              </h3>
              <div className="mt-auto flex items-baseline gap-2">
                <p className="text-lg font-bold tracking-tight text-green-700 sm:text-xl">€{deal.discountPrice.toFixed(2)}</p>
                <p className="text-xs text-muted-foreground line-through">€{deal.originalPrice.toFixed(2)}</p>
              </div>
              <div className="mt-2 flex items-center justify-between gap-2 text-xs">
                <span className="rounded-full bg-green-50 px-2 py-0.5 font-semibold text-green-700">{deal.store}</span>
                {deal.note && (
                  <span className="hidden items-center truncate text-muted-foreground sm:flex">
                    <Tag className="mr-1 h-3 w-3 shrink-0" />
                    <span className="truncate">{deal.note}</span>
                  </span>
                )}
              </div>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  )
}
