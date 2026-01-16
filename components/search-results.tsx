"use client"

import type React from "react"
import Image from "next/image"
import Link from "next/link"
import { Heart, ShoppingCart, ExternalLink } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/components/ui/use-toast"
import { useAppStore } from "@/lib/store"

// Mock data for search results
const mockProducts = [
  {
    id: "1",
    name: "Olive Oil Extra Virgin",
    image: "/placeholder.svg?height=200&width=200",
    prices: [
      { store: "Mercadona", price: 6.49, originalPrice: 8.99 },
      { store: "Lidl", price: 6.99 },
      { store: "Carrefour", price: 7.25 },
    ],
    category: "oils",
  },
  {
    id: "2",
    name: "Fresh Avocados (Pack of 4)",
    image: "/placeholder.svg?height=200&width=200",
    prices: [
      { store: "Mercadona", price: 3.99 },
      { store: "Lidl", price: 3.49, originalPrice: 4.99 },
      { store: "Carrefour", price: 4.25 },
    ],
    category: "fruits",
  },
  {
    id: "3",
    name: "Serrano Ham (100g)",
    image: "/placeholder.svg?height=200&width=200",
    prices: [
      { store: "Mercadona", price: 6.49 },
      { store: "Lidl", price: 6.99 },
      { store: "Carrefour", price: 5.99, originalPrice: 7.99 },
    ],
    category: "meat",
  },
  {
    id: "4",
    name: "Spanish Manchego Cheese",
    image: "/placeholder.svg?height=200&width=200",
    prices: [
      { store: "Mercadona", price: 10.99 },
      { store: "Lidl", price: 11.49 },
      { store: "Carrefour", price: 9.99, originalPrice: 12.99 },
    ],
    category: "dairy",
  },
  {
    id: "5",
    name: "Organic Milk (1L)",
    image: "/placeholder.svg?height=200&width=200",
    prices: [
      { store: "Mercadona", price: 1.29 },
      { store: "Lidl", price: 1.19, originalPrice: 1.49 },
      { store: "Carrefour", price: 1.35 },
    ],
    category: "dairy",
  },
  {
    id: "6",
    name: "Fresh Baguette",
    image: "/placeholder.svg?height=200&width=200",
    prices: [
      { store: "Mercadona", price: 0.89, originalPrice: 1.19 },
      { store: "Lidl", price: 0.79 },
      { store: "Carrefour", price: 0.95 },
    ],
    category: "bakery",
  },
]

export default function SearchResults({
  query,
  category,
}: {
  query: string
  category: string
}) {
  const { toast } = useToast()
  const { addToFavorites, removeFromFavorites, isFavorite, addToShoppingList } = useAppStore()

  // In a real app, we would fetch data based on query and filters
  // For now, we'll just filter the mock data
  let filteredProducts = [...mockProducts]

  if (query) {
    filteredProducts = filteredProducts.filter((product) => product.name.toLowerCase().includes(query.toLowerCase()))
  }

  if (category) {
    filteredProducts = filteredProducts.filter((product) => product.category === category)
  }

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
                      <p className="text-sm text-muted-foreground mb-4">Available at {product.prices.length} stores</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => handleToggleFavorite(e, product)}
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
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <ExternalLink className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  <div className="flex justify-between items-center mt-4 pt-4 border-t">
                    <Link href={`/product/${product.id}`}>
                      <Button variant="outline">View Details</Button>
                    </Link>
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
