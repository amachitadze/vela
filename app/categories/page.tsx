"use client"

import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { ArrowLeft, Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { useTranslation } from "@/lib/translations"

// Mock categories data
const categories = [
  { id: "dairy", name: "Dairy & Eggs", image: "/placeholder.svg?height=200&width=200", count: 124 },
  { id: "fruits", name: "Fruits & Vegetables", image: "/placeholder.svg?height=200&width=200", count: 156 },
  { id: "meat", name: "Meat & Seafood", image: "/placeholder.svg?height=200&width=200", count: 98 },
  { id: "bakery", name: "Bakery", image: "/placeholder.svg?height=200&width=200", count: 87 },
  { id: "pantry", name: "Pantry", image: "/placeholder.svg?height=200&width=200", count: 203 },
  { id: "frozen", name: "Frozen Foods", image: "/placeholder.svg?height=200&width=200", count: 76 },
  { id: "beverages", name: "Beverages", image: "/placeholder.svg?height=200&width=200", count: 112 },
  { id: "snacks", name: "Snacks & Candy", image: "/placeholder.svg?height=200&width=200", count: 145 },
  { id: "health", name: "Health & Beauty", image: "/placeholder.svg?height=200&width=200", count: 89 },
  { id: "household", name: "Household", image: "/placeholder.svg?height=200&width=200", count: 67 },
  { id: "baby", name: "Baby & Child", image: "/placeholder.svg?height=200&width=200", count: 43 },
  { id: "pets", name: "Pet Supplies", image: "/placeholder.svg?height=200&width=200", count: 52 },
]

export default function CategoriesPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const { t } = useTranslation()

  const filteredCategories = categories.filter((category) =>
    category.name.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  return (
    <div className="container mx-auto px-4 py-8">
      <Link href="/" className="inline-flex items-center text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="mr-2 h-4 w-4" />
        {t("common.back")}
      </Link>

      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">{t("menu.categories")}</h1>
        <p className="text-muted-foreground">{t("categories.browse_all")}</p>
      </div>

      <div className="relative max-w-md mb-8">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder={t("categories.search_placeholder")}
          className="pl-10"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
        {filteredCategories.map((category) => (
          <Link key={category.id} href={`/search?category=${category.id}`}>
            <Card className="overflow-hidden hover:shadow-md transition-shadow">
              <CardContent className="p-0">
                <div className="relative h-40 w-full">
                  <Image src={category.image || "/placeholder.svg"} alt={category.name} fill className="object-cover" />
                </div>
                <div className="p-4">
                  <h3 className="font-medium">{category.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    {category.count} {t("categories.products")}
                  </p>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
