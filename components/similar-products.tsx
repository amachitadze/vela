import Link from "next/link"
import Image from "next/image"

import { Card, CardContent } from "@/components/ui/card"

// Mock data for similar products
const mockProducts = [
  {
    id: "5",
    name: "Organic Olive Oil",
    image: "/placeholder.svg?height=200&width=200",
    price: 8.99,
    store: "Mercadona",
    category: "oils",
  },
  {
    id: "6",
    name: "Olive Oil Spray",
    image: "/placeholder.svg?height=200&width=200",
    price: 4.99,
    store: "Lidl",
    category: "oils",
  },
  {
    id: "7",
    name: "Sunflower Oil",
    image: "/placeholder.svg?height=200&width=200",
    price: 3.49,
    store: "Carrefour",
    category: "oils",
  },
  {
    id: "8",
    name: "Avocado Oil",
    image: "/placeholder.svg?height=200&width=200",
    price: 9.99,
    store: "Dia",
    category: "oils",
  },
]

export default function SimilarProducts({
  currentProductId,
  category,
}: {
  currentProductId: string
  category: string
}) {
  // In a real app, we would fetch similar products based on the category
  const similarProducts = mockProducts.filter(
    (product) => product.category === category && product.id !== currentProductId,
  )

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {similarProducts.map((product) => (
        <Link key={product.id} href={`/product/${product.id}`}>
          <Card className="h-full hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="aspect-square relative mb-3">
                <Image
                  src={product.image || "/placeholder.svg"}
                  alt={product.name}
                  fill
                  className="object-cover rounded-md"
                />
              </div>
              <h3 className="font-medium line-clamp-2 mb-1">{product.name}</h3>
              <div className="flex justify-between items-center">
                <span className="text-green-600 font-bold">€{product.price.toFixed(2)}</span>
                <span className="text-xs text-muted-foreground">{product.store}</span>
              </div>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  )
}
