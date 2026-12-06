"use client"

import type React from "react"
import Image from "next/image"
import Link from "next/link"
import { Heart, ShoppingCart, ExternalLink, Search } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/components/ui/use-toast"
import { useSearchParams } from "next/navigation"
import { useAppStore } from "@/lib/store"
import { searchCatalog } from "@/lib/catalog"
import { useCatalog } from "@/components/catalog-provider"
import SponsoredProduct from "@/components/sponsored-product"

export default function SearchResults({
  query,
  category,
}: {
  query: string
  category: string
}) {
  const { toast } = useToast()
  const { addToFavorites, removeFromFavorites, isFavorite, addToShoppingList } = useAppStore()

  const searchParams = useSearchParams()
  const { products: catalogProducts } = useCatalog()
  const num = (key: string) => {
    const v = searchParams.get(key)
    return v === null || v === "" ? undefined : Number(v)
  }

  // Demo catalog filtered by the query and every filter in the URL
  const filteredProducts = searchCatalog({
    q: query,
    categories: category ? [category] : searchParams.getAll("category"),
    stores: searchParams.getAll("supermarket"),
    brands: searchParams.getAll("brand"),
    minPrice: num("minPrice"),
    maxPrice: num("maxPrice"),
    sort: searchParams.get("sort") ?? undefined,
  }, catalogProducts)

  const handleToggleFavorite = (e: React.MouseEvent, product: any) => {
    e.preventDefault()
    e.stopPropagation()

    if (isFavorite(product.id)) {
      removeFromFavorites(product.id)
      toast({
        title: "Removed from favorites",
        description: `${product.name} has been removed from your favorites.`,
      })
    } else {
      addToFavorites(product)
      toast({
        title: "Added to favorites",
        description: `${product.name} has been added to your favorites.`,
      })
    }
  }

  const handleAddToList = (e: React.MouseEvent, product: any) => {
    e.preventDefault()
    e.stopPropagation()

    addToShoppingList(product, 1)
    toast({
      title: "Added to shopping list",
      description: `${product.name} has been added to your shopping list.`,
    })
  }

  if (filteredProducts.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed bg-white px-6 py-14 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-green-50 text-green-600">
          <Search className="h-6 w-6" />
        </div>
        <h2 className="mb-2 text-xl font-bold">No products found</h2>
        <p className="text-muted-foreground">Try adjusting your search or filters to find what you&apos;re looking for.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button asChild>
            <Link href="/search">Clear search and filters</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/categories">Browse categories</Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <p className="mb-4 text-sm text-muted-foreground" aria-live="polite">
        <span className="font-semibold text-foreground">{filteredProducts.length}</span>{" "}
        {filteredProducts.length === 1 ? "product" : "products"} found
      </p>
      <SponsoredProduct results={filteredProducts} />
      <div className="space-y-4">
        {filteredProducts.map((product) => {
          const sorted = [...product.prices].sort((a, b) => a.price - b.price)
          const lowest = sorted.length ? sorted[0].price : null
          const highest = sorted.length ? sorted[sorted.length - 1].price : null
          const saving = lowest !== null && highest !== null && highest > lowest ? Math.round((1 - lowest / highest) * 100) : 0
          const fav = isFavorite(product.id)

          return (
            <Card key={product.id} className="group overflow-hidden transition-all duration-200 hover:shadow-card-hover">
              <CardContent className="p-0">
                <div className="flex flex-col sm:flex-row">
                  <Link
                    href={`/product/${product.id}`}
                    className="relative block h-48 w-full shrink-0 border-b bg-white sm:border-b-0 sm:border-r sm:h-auto sm:min-h-[15rem] sm:w-52"
                    aria-label={`View ${product.name}`}
                    tabIndex={-1}
                  >
                    <Image
                      src={product.image || "/placeholder.svg"}
                      alt={product.name}
                      fill
                      sizes="(max-width: 640px) 100vw, 208px"
                      className="object-contain p-4 transition-transform duration-300 group-hover:scale-105"
                    />
                    {saving > 0 && (
                      <Badge className="absolute left-3 top-3 rounded-full border-transparent bg-accent font-bold text-accent-foreground hover:bg-accent">
                        Save {saving}%
                      </Badge>
                    )}
                  </Link>

                  <div className="flex flex-1 flex-col p-4 sm:p-5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="text-lg font-bold leading-snug">
                          <Link href={`/product/${product.id}`} className="hover:text-primary">
                            {product.name}
                          </Link>
                        </h3>
                        {(product.brand || product.size) && (
                          <p className="text-sm text-muted-foreground">
                            {[product.brand, product.size].filter(Boolean).join(" · ")}
                          </p>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={(e) => handleToggleFavorite(e, product)}
                        aria-label={fav ? "Remove " + product.name + " from favorites" : "Add " + product.name + " to favorites"}
                        aria-pressed={fav}
                        className={`-mr-2 -mt-1 shrink-0 ${fav ? "text-red-500" : "text-muted-foreground hover:text-red-500"}`}
                      >
                        <Heart className="h-5 w-5" fill={fav ? "currentColor" : "none"} />
                      </Button>
                    </div>

                    {sorted.length === 0 ? (
                      <p className="my-4 rounded-xl bg-muted/60 px-3 py-2 text-sm text-muted-foreground">No prices yet</p>
                    ) : (
                      <ul className="my-4 divide-y divide-border/60 overflow-hidden rounded-xl border border-border/60">
                        {sorted.map((price, index) => {
                          const best = price.price === lowest
                          return (
                            <li
                              key={index}
                              className={`flex items-center justify-between gap-2 px-3 py-2 ${best ? "bg-green-50" : "bg-white"}`}
                            >
                              <div className="flex min-w-0 items-center gap-2">
                                <span className={`truncate text-sm font-semibold ${best ? "text-green-800" : ""}`}>{price.store}</span>
                                {best && (
                                  <Badge className="rounded-full border-transparent bg-green-600 px-2 py-0 text-[10px] hover:bg-green-600">
                                    Best price
                                  </Badge>
                                )}
                              </div>
                              <div className="flex shrink-0 items-center gap-2">
                                {price.originalPrice && (
                                  <span className="text-xs text-muted-foreground line-through">€{price.originalPrice.toFixed(2)}</span>
                                )}
                                <span className={`font-bold tabular-nums ${best ? "text-green-700" : ""}`}>€{price.price.toFixed(2)}</span>
                                {price.url && (
                                  <a
                                    href={price.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={"View at " + price.store}
                                    className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
                                  >
                                    <ExternalLink className="h-4 w-4" />
                                  </a>
                                )}
                              </div>
                            </li>
                          )
                        })}
                      </ul>
                    )}

                    <div className="mt-auto flex items-center justify-between gap-3">
                      <Button asChild variant="outline">
                        <Link href={`/product/${product.id}`}>View Details</Link>
                      </Button>
                      <Button onClick={(e) => handleAddToList(e, product)}>
                        <ShoppingCart className="h-4 w-4" />
                        Add to List
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
