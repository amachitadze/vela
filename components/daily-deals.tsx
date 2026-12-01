import Link from "next/link"
import Image from "next/image"
import { Tag } from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

// Mock data for daily deals
const deals = [
  {
    id: "1",
    title: "Olive Oil Extra Virgin",
    image: "/placeholder.svg?height=200&width=200",
    originalPrice: 8.99,
    discountPrice: 6.49,
    discount: 28,
    store: "Mercadona",
    expiresIn: "2 days",
  },
  {
    id: "2",
    title: "Fresh Avocados (Pack of 4)",
    image: "/placeholder.svg?height=200&width=200",
    originalPrice: 4.99,
    discountPrice: 3.49,
    discount: 30,
    store: "Lidl",
    expiresIn: "1 day",
  },
  {
    id: "3",
    title: "Serrano Ham (100g)",
    image: "/placeholder.svg?height=200&width=200",
    originalPrice: 7.99,
    discountPrice: 5.99,
    discount: 25,
    store: "Carrefour",
    expiresIn: "3 days",
  },
  {
    id: "4",
    title: "Spanish Manchego Cheese",
    image: "/placeholder.svg?height=200&width=200",
    originalPrice: 12.99,
    discountPrice: 9.99,
    discount: 23,
    store: "Dia",
    expiresIn: "2 days",
  },
]

export default function DailyDeals() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
      {deals.map((deal) => (
        <Link key={deal.id} href={`/product/${deal.id}`} className="group rounded-xl">
          <Card className="h-full overflow-hidden transition-all group-hover:-translate-y-0.5 group-hover:shadow-card-hover">
            <div className="relative">
              <Badge className="absolute right-2 top-2 z-10 border-transparent bg-green-600 shadow-sm hover:bg-green-700">
                {deal.discount}% OFF
              </Badge>
              <Image
                src={deal.image || "/placeholder.svg"}
                alt={deal.title}
                width={200}
                height={200}
                className="h-32 w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] sm:h-48"
              />
            </div>
            <CardContent className="p-3 sm:p-4">
              <h3 className="mb-2 line-clamp-2 min-h-[2.5rem] text-sm font-medium leading-5 sm:min-h-[3rem] sm:text-base sm:leading-6">
                {deal.title}
              </h3>
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-muted-foreground line-through text-sm">€{deal.originalPrice.toFixed(2)}</p>
                  <p className="text-base font-bold text-green-600 sm:text-lg">€{deal.discountPrice.toFixed(2)}</p>
                </div>
                <div className="text-xs text-muted-foreground flex items-center">
                  <Tag className="h-3 w-3 mr-1" />
                  <span>Expires in {deal.expiresIn}</span>
                </div>
              </div>
              <p className="text-xs mt-2">
                Available at <span className="font-bold text-green-600">{deal.store}</span>
              </p>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  )
}
