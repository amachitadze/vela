"use client"
import Image from "next/image"
import Link from "next/link"
import { Heart, ShoppingCart, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/components/ui/use-toast"
import { useAppStore } from "@/lib/store"
import ProtectedRoute from "@/components/protected-route"

export default function FavoritesPage() {
  const { toast } = useToast()
  const { favorites, removeFromFavorites, addToShoppingList } = useAppStore()

  const handleRemoveFromFavorites = (productId: string, productName: string) => {
    removeFromFavorites(productId)
    toast({
      title: "Removed from favorites",
      description: `${productName} has been removed from your favorites.`,
    })
  }

  const handleAddToList = (product: any) => {
    addToShoppingList(product, 1)
    toast({
      title: "Added to shopping list",
      description: `${product.name} has been added to your shopping list.`,
    })
  }

  return (
    <ProtectedRoute>
      <div className="container mx-auto px-4 py-6 sm:py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl flex items-center gap-2">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-green-600 text-white shadow-primary-glow"><Heart className="h-6 w-6" aria-hidden="true" /></span>
              Favorites
            </h1>
            <p className="mt-2 text-muted-foreground">Your saved products for quick access</p>
          </div>
        </div>

        {favorites.length === 0 ? (
          <div className="text-center py-12">
            <h2 className="text-xl font-medium mb-2">No favorites yet</h2>
            <p className="text-muted-foreground mb-6">Add products to your favorites for quick access</p>
            <Link href="/search">
              <Button >Browse Products</Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {favorites.map((product) => {
              // Find the lowest price
              const lowestPrice = Math.min(...product.prices.map((p) => p.price))

              return (
                <Card key={product.id} className="overflow-hidden rounded-2xl transition-shadow hover:shadow-card-hover">
                  <CardContent className="p-0">
                    <div className="relative">
                      <Image
                        src={product.image || "/placeholder.svg"}
                        alt={product.name}
                        width={400}
                        height={200}
                        className="w-full h-48 object-cover"
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-2 right-2 bg-white/80 hover:bg-white/90 text-red-500"
                        onClick={() => handleRemoveFromFavorites(product.id, product.name)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="p-4">
                      <h3 className="font-medium mb-2">
                        <Link href={`/product/${product.id}`} className="hover:text-green-600">
                          {product.name}
                        </Link>
                      </h3>

                      <div className="space-y-2 mb-4">
                        {product.prices.map((price, index) => {
                          const isLowestPrice = price.price === lowestPrice

                          return (
                            <div key={index} className="flex justify-between items-center">
                              <span className={`text-sm ${isLowestPrice ? "font-bold text-green-600" : ""}`}>
                                {price.store}
                              </span>
                              <div className="flex items-center gap-2">
                                {price.originalPrice && (
                                  <span className="text-xs text-muted-foreground line-through">
                                    €{price.originalPrice.toFixed(2)}
                                  </span>
                                )}
                                <span className={`font-medium ${isLowestPrice ? "text-green-600" : ""}`}>
                                  €{price.price.toFixed(2)}
                                </span>
                                {isLowestPrice && (
                                  <Badge
                                    variant="outline"
                                    className="text-xs bg-green-50 text-green-600 border-green-200"
                                  >
                                    Best
                                  </Badge>
                                )}
                              </div>
                            </div>
                          )
                        })}
                      </div>

                      <div className="flex justify-between items-center">
                        <span className="text-xs text-muted-foreground">
                          Added on {new Date().toLocaleDateString()}
                        </span>
                        <Button
                          size="sm"
                          
                          onClick={() => handleAddToList(product)}
                        >
                          <ShoppingCart className="h-3 w-3 mr-1" />
                          Add to List
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>
    </ProtectedRoute>
  )
}
