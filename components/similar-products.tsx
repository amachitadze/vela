"use client"

import { useMemo } from "react"
import Image from "next/image"
import Link from "next/link"

import { Card, CardContent } from "@/components/ui/card"
import { useCatalog } from "@/components/catalog-provider"

/** Other products from the live catalog: same category first, then anything with a price. */
export default function SimilarProducts({
  currentProductId,
  category,
}: {
  currentProductId: string
  category: string
}) {
  const { products } = useCatalog()

  const similar = useMemo(() => {
    const others = products.filter((p) => p.id !== currentProductId && p.prices.length > 0)
    const same = others.filter((p) => p.category === category)
    const rest = others.filter((p) => p.category !== category)
    return [...same, ...rest].slice(0, 4)
  }, [products, currentProductId, category])

  if (similar.length === 0) {
    return <p className="text-sm text-muted-foreground">No similar products yet.</p>
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
      {similar.map((product) => {
        const best = product.prices.reduce((a, b) => (b.price < a.price ? b : a))
        return (
          <Link key={product.id} href={`/product/${product.id}`} className="group rounded-2xl">
            <Card className="flex h-full flex-col overflow-hidden p-2 transition-all duration-200 group-hover:-translate-y-1 group-hover:shadow-card-hover">
              <div className="relative aspect-square overflow-hidden rounded-xl bg-white ring-1 ring-border/50">
                <Image
                  src={product.image || "/placeholder.svg"}
                  alt={product.name}
                  fill
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className="object-contain p-3 transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <CardContent className="flex flex-1 flex-col p-2 pt-3 sm:p-3">
                <h3 className="mb-2 line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-5">{product.name}</h3>
                <div className="mt-auto flex items-center justify-between gap-2">
                  <span className="text-lg font-bold tracking-tight text-green-700">€{best.price.toFixed(2)}</span>
                  <span className="truncate rounded-full bg-green-50 px-2 py-0.5 text-xs font-semibold text-green-700">
                    {best.store}
                  </span>
                </div>
              </CardContent>
            </Card>
          </Link>
        )
      })}
    </div>
  )
}
