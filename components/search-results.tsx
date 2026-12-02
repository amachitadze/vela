"use client"

import type React from "react"
import Image from "next/image"
import Link from "next/link"
import { Heart, ShoppingCart, ExternalLink } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/components/ui/use-toast"
import { useSearchParams } from "next/navigation"
import { useAppStore } from "@/lib/store"
import { searchCatalog } from "@/lib/catalog"
import { useCatalog } from "@/components/catalog-provider"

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
      <div className="text-center py-12">
        <h2 className="text-xl font-medium mb-2">No products found</h2>
        <p className="text-muted-foreground">Try adjusting your search or filters to find what you're looking for.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button asChild variant="outline">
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
    <div className="space-y-4">
      {filteredProducts.map((product) => {
        // Find the lowest price
        const lowestPrice = Math.min(...product.prices.map((p) => p.price))

        return (
          <Card key={product.id} className="overflow-hidden">
            <CardContent className="p-0">
              <div className="flex flex-col sm:flex-row">
                <div className="relative w-full sm:w-48 h-48">
                  <Image src={product.image || "/placeholder.svg"} alt={product.name} fill className="object-cover" />
                </div>
                <div className="flex-1 p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-medium text-lg mb-1">
                        <Link href={`/product/${product.id}`} className="hover:text-green-600">
                          {product.name}
                        </Link>
                      </h3>
                      {(product.brand || product.size) && (
                        <p className="text-sm text-muted-foreground">
                          {[product.brand, product.size].filter(Boolean).join(" · ")}
                        </p>
                      )}
                      <p className="text-sm text-muted-foreground mb-4">
                        {product.prices.length > 0
                          ? `Available at ${product.prices.length} ${product.prices.length === 1 ? "store" : "stores"}`
                          : "No prices yet"}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => handleToggleFavorite(e, product)}
                      aria-label={isFavorite(product.id) ? "Remove " + product.name + " from favorites" : "Add " + product.name + " to favorites"}
                      aria-pressed={isFavorite(product.id)}
                      className={isFavorite(product.id) ? "text-red-500" : "text-muted-foreground hover:text-red-500"}
                    >
                      <Heart className="h-5 w-5" fill={isFavorite(product.id) ? "currentColor" : "none"} />
                    </Button>
                  </div>

                  <div className="space-y-2">
                    {product.prices.map((price, index) => {
                      const isLowestPrice = price.price === lowestPrice

                      return (
                        <div key={index} className="flex justify-between items-center">
                          <div className="flex items-center">
                            <span className={`font-medium mr-2 ${isLowestPrice ? "text-green-600" : ""}`}>
                              {price.store}
                            </span>
                            {isLowestPrice && (
                              <Badge variant="outline" className="text-xs bg-green-50 text-green-600 border-green-200">
                                Best Price
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            {price.originalPrice && (
                              <span className="text-sm text-muted-foreground line-through">
                                €{price.originalPrice.toFixed(2)}
                              </span>
                            )}
                            <span className={`font-bold ${isLowestPrice ? "text-green-600" : ""}`}>
                              €{price.price.toFixed(2)}
                            </span>
                            {price.url && (
                              <Button asChild variant="ghost" size="icon" className="h-9 w-9">
                                <a href={price.url} target="_blank" rel="noopener noreferrer" aria-label={"View at " + price.store}>
                                  <ExternalLink className="h-4 w-4" />
                                </a>
                              </Button>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  <div className="flex justify-between items-center mt-4 pt-4 border-t">
                    <Button asChild variant="outline">
                      <Link href={`/product/${product.id}`}>View Details</Link>
                    </Button>
                    <Button className="bg-green-600 hover:bg-green-700" onClick={(e) => handleAddToList(e, product)}>
                      <ShoppingCart className="mr-2 h-4 w-4" />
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
  )
}
