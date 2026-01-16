"use client"
import { useState, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { ArrowLeft, Clock, Store } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useTranslation } from "@/lib/translations"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useSearchParams } from "next/navigation"

// Mock all deals data (expanded from the deals page)
const allDeals = [
  // Weekend Flash Sale - Mercadona
  {
    id: "d1",
    title: "Olive Oil Extra Virgin",
    image: "/placeholder.svg?height=200&width=200",
    originalPrice: 8.99,
    discountPrice: 6.49,
    discount: 28,
    store: "Mercadona",
    endDate: "2023-06-30",
    category: "Groceries",
  },
  {
    id: "d2",
    title: "Fresh Avocados (Pack of 4)",
    image: "/placeholder.svg?height=200&width=200",
    originalPrice: 4.99,
    discountPrice: 3.49,
    discount: 30,
    store: "Mercadona",
    endDate: "2023-06-30",
    category: "Produce",
  },
  {
    id: "d3",
    title: "Serrano Ham (100g)",
    image: "/placeholder.svg?height=200&width=200",
    originalPrice: 7.99,
    discountPrice: 5.99,
    discount: 25,
    store: "Mercadona",
    endDate: "2023-06-30",
    category: "Deli",
  },
  // Summer Essentials - Lidl
  {
    id: "d4",
    title: "Sunscreen SPF 50",
    image: "/placeholder.svg?height=200&width=200",
    originalPrice: 10.99,
    discountPrice: 7.99,
    discount: 27,
    store: "Lidl",
    endDate: "2023-07-15",
    category: "Personal Care",
  },
  {
    id: "d5",
    title: "Beach Towel",
    image: "/placeholder.svg?height=200&width=200",
    originalPrice: 12.99,
    discountPrice: 9.99,
    discount: 23,
    store: "Lidl",
    endDate: "2023-07-15",
    category: "Home",
  },
  {
    id: "d6",
    title: "Insulated Water Bottle",
    image: "/placeholder.svg?height=200&width=200",
    originalPrice: 11.99,
    discountPrice: 8.49,
    discount: 29,
    store: "Lidl",
    endDate: "2023-07-15",
    category: "Home",
  },
  // Back to School - Carrefour
  {
    id: "d7",
    title: "Notebook Set",
    image: "/placeholder.svg?height=200&width=200",
    originalPrice: 6.99,
    discountPrice: 4.99,
    discount: 29,
    store: "Carrefour",
    endDate: "2023-09-15",
    category: "Stationery",
  },
  {
    id: "d8",
    title: "Backpack",
    image: "/placeholder.svg?height=200&width=200",
    originalPrice: 29.99,
    discountPrice: 19.99,
    discount: 33,
    store: "Carrefour",
    endDate: "2023-09-15",
    category: "Accessories",
  },
  {
    id: "d9",
    title: "Pencil Case",
    image: "/placeholder.svg?height=200&width=200",
    originalPrice: 4.99,
    discountPrice: 3.49,
    discount: 30,
    store: "Carrefour",
    endDate: "2023-09-15",
    category: "Stationery",
  },
  // Healthy Living - Dia
  {
    id: "d10",
    title: "Organic Quinoa",
    image: "/placeholder.svg?height=200&width=200",
    originalPrice: 4.99,
    discountPrice: 3.99,
    discount: 20,
    store: "Dia",
    endDate: "2023-08-31",
    category: "Groceries",
  },
  {
    id: "d11",
    title: "Chia Seeds",
    image: "/placeholder.svg?height=200&width=200",
    originalPrice: 3.49,
    discountPrice: 2.79,
    discount: 20,
    store: "Dia",
    endDate: "2023-08-31",
    category: "Groceries",
  },
  {
    id: "d12",
    title: "Almond Milk",
    image: "/placeholder.svg?height=200&width=200",
    originalPrice: 2.49,
    discountPrice: 1.99,
    discount: 20,
    store: "Dia",
    endDate: "2023-08-31",
    category: "Dairy & Alternatives",
  },
  // Additional deals
  {
    id: "d13",
    title: "Spanish Manchego Cheese",
    image: "/placeholder.svg?height=200&width=200",
    originalPrice: 12.99,
    discountPrice: 9.99,
    discount: 23,
    store: "Mercadona",
    endDate: "2023-07-05",
    category: "Dairy & Alternatives",
  },
  {
    id: "d14",
    title: "Organic Tomatoes (1kg)",
    image: "/placeholder.svg?height=200&width=200",
    originalPrice: 3.99,
    discountPrice: 2.99,
    discount: 25,
    store: "Lidl",
    endDate: "2023-06-28",
    category: "Produce",
  },
  {
    id: "d15",
    title: "Whole Grain Bread",
    image: "/placeholder.svg?height=200&width=200",
    originalPrice: 2.49,
    discountPrice: 1.99,
    discount: 20,
    store: "Carrefour",
    endDate: "2023-06-25",
    category: "Bakery",
  },
  {
    id: "d16",
    title: "Free Range Eggs (12 pack)",
    image: "/placeholder.svg?height=200&width=200",
    originalPrice: 3.29,
    discountPrice: 2.79,
    discount: 15,
    store: "Dia",
    endDate: "2023-06-29",
    category: "Dairy & Alternatives",
  },
]

// Get unique stores for filter
const stores = Array.from(new Set(allDeals.map((deal) => deal.store)))
// Get unique categories for filter
const categories = Array.from(new Set(allDeals.map((deal) => deal.category)))

export default function AllDealsPage({ searchParams }: { searchParams: { store?: string } }) {
  const { t } = useTranslation()
  const [filteredDeals, setFilteredDeals] = useState(allDeals)
  const [selectedStore, setSelectedStore] = useState<string>(searchParams.store || "all")
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [sortBy, setSortBy] = useState<string>("discount")
  const [isLoading, setIsLoading] = useState(false)
  const deals = allDeals // Use the mock data
  const sortOption = sortBy

  // Make sure to filter deals by store if the store parameter is present
  const searchParamsNew = useSearchParams()
  const storeParam = searchParamsNew.get("store")

  useEffect(() => {
    // Fetch deals
    const fetchDeals = async () => {
      setIsLoading(true)
      try {
        // In a real app, you would fetch from an API with the store parameter
        // For now, we'll just filter the mock data
        let filteredDeals = [...deals]

        if (storeParam) {
          filteredDeals = filteredDeals.filter((deal) => deal.store.toLowerCase() === storeParam.toLowerCase())
        }

        // Apply other filters and sorting here...
        if (selectedStore && selectedStore !== "all") {
          filteredDeals = filteredDeals.filter((deal) => deal.store.toLowerCase() === selectedStore.toLowerCase())
        }

        // Apply category filter
        if (selectedCategory && selectedCategory !== "all") {
          filteredDeals = filteredDeals.filter((deal) => deal.category === selectedCategory)
        }

        // Apply sorting
        if (sortBy === "discount") {
          filteredDeals.sort((a, b) => b.discount - a.discount)
        } else if (sortBy === "price") {
          filteredDeals.sort((a, b) => a.discountPrice - b.discountPrice)
        } else if (sortBy === "expiry") {
          filteredDeals.sort((a, b) => new Date(a.endDate).getTime() - new Date(b.endDate).getTime())
        }

        setFilteredDeals(filteredDeals)
      } catch (error) {
        console.error("Error fetching deals:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchDeals()
  }, [storeParam, selectedCategory, sortOption, selectedStore, sortBy, deals])

  return (
    <div className="container mx-auto px-4 py-8">
      <Link href="/deals" className="inline-flex items-center text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="mr-2 h-4 w-4" />
        {t("common.back")}
      </Link>

      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">{t("deals.all_deals") || "All Deals"}</h1>
        <p className="text-muted-foreground">
          {t("deals.all_deals_description") || "Browse all available deals across supermarkets"}
        </p>
      </div>

      {/* Filters */}
      <div className="bg-muted/50 p-4 rounded-lg mb-8">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <label className="text-sm font-medium mb-1 block">{t("deals.filter_by_store") || "Filter by Store"}</label>
            <Select value={selectedStore} onValueChange={setSelectedStore}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder={t("deals.all_stores") || "All Stores"} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("deals.all_stores") || "All Stores"}</SelectItem>
                {stores.map((store) => (
                  <SelectItem key={store} value={store.toLowerCase()}>
                    {store}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex-1">
            <label className="text-sm font-medium mb-1 block">
              {t("deals.filter_by_category") || "Filter by Category"}
            </label>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder={t("deals.all_categories") || "All Categories"} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("deals.all_categories") || "All Categories"}</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex-1">
            <label className="text-sm font-medium mb-1 block">{t("deals.sort_by") || "Sort By"}</label>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder={t("deals.sort_by") || "Sort By"} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="discount">{t("deals.highest_discount") || "Highest Discount"}</SelectItem>
                <SelectItem value="price">{t("deals.lowest_price") || "Lowest Price"}</SelectItem>
                <SelectItem value="expiry">{t("deals.expiring_soon") || "Expiring Soon"}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Deals Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {filteredDeals.map((deal) => (
          <DealCard key={deal.id} deal={deal} />
        ))}
      </div>

      {filteredDeals.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">{t("deals.no_deals_found") || "No deals found matching your filters"}</p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => {
              setSelectedStore("all")
              setSelectedCategory("all")
            }}
          >
            {t("deals.reset_filters") || "Reset Filters"}
          </Button>
        </div>
      )}
    </div>
  )
}

interface DealCardProps {
  deal: any
}

function DealCard({ deal }: DealCardProps) {
  const { t } = useTranslation()

  // Calculate days remaining
  const daysRemaining = Math.ceil((new Date(deal.endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))

  return (
    <Link href={`/product/${deal.id}`}>
      <Card className="overflow-hidden h-full hover:shadow-md transition-shadow">
        <div className="relative">
          <Badge className="absolute top-2 right-2 bg-red-600 hover:bg-red-700">
            {deal.discount}% {t("deals.off") || "OFF"}
          </Badge>
          <Image
            src={deal.image || "/placeholder.svg"}
            alt={deal.title}
            width={200}
            height={200}
            className="w-full h-48 object-cover"
          />
        </div>
        <CardContent className="p-4">
          <h3 className="font-medium line-clamp-2 mb-2">{deal.title}</h3>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-muted-foreground line-through text-sm">€{deal.originalPrice.toFixed(2)}</p>
              <p className="text-green-600 font-bold">€{deal.discountPrice.toFixed(2)}</p>
            </div>
            <div className="text-xs text-muted-foreground flex items-center">
              <Clock className="h-3 w-3 mr-1" />
              <span>
                {daysRemaining} {t("deals.days_left") || "days left"}
              </span>
            </div>
          </div>
          <div className="flex items-center mt-2 text-xs">
            <Store className="h-3 w-3 mr-1 text-muted-foreground" />
            <span className="font-medium text-muted-foreground">{deal.store}</span>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
