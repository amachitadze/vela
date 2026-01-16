"use client"

import { useState } from "react"
import { Search, Filter, ArrowUpDown, ChevronDown } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

// Mock data
const generateProductData = () => {
  const products = [
    { id: "1", name: "Organic Bananas", category: "Fruits" },
    { id: "2", name: "Extra Virgin Olive Oil", category: "Oils & Vinegars" },
    { id: "3", name: "Free Range Eggs (Dozen)", category: "Dairy & Eggs" },
    { id: "4", name: "Whole Grain Bread", category: "Bakery" },
    { id: "5", name: "Grass-Fed Ground Beef", category: "Meat" },
    { id: "6", name: "Organic Spinach", category: "Vegetables" },
    { id: "7", name: "Greek Yogurt", category: "Dairy & Eggs" },
    { id: "8", name: "Atlantic Salmon Fillet", category: "Seafood" },
    { id: "9", name: "Organic Honey", category: "Sweeteners" },
    { id: "10", name: "Almond Milk", category: "Dairy Alternatives" },
  ]

  return products.map((product) => {
    const views = Math.floor(Math.random() * 1000) + 200
    const comparisons = Math.floor(views * (Math.random() * 0.3 + 0.5))
    const additions = Math.floor(comparisons * (Math.random() * 0.3 + 0.3))
    const conversionRate = (additions / views) * 100

    return {
      ...product,
      views,
      comparisons,
      additions,
      conversionRate: conversionRate.toFixed(2),
      pricePosition: Math.random() > 0.5 ? "competitive" : Math.random() > 0.5 ? "higher" : "lower",
      trend: Math.random() > 0.5 ? "up" : Math.random() > 0.5 ? "down" : "stable",
    }
  })
}

export function PartnerProductPerformance() {
  const [products] = useState(generateProductData)
  const [searchQuery, setSearchQuery] = useState("")
  const [sortField, setSortField] = useState<string>("views")
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc")

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc")
    } else {
      setSortField(field)
      setSortDirection("desc")
    }
  }

  const filteredProducts = products
    .filter(
      (product) =>
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.category.toLowerCase().includes(searchQuery.toLowerCase()),
    )
    .sort((a, b) => {
      let compareA = a[sortField as keyof typeof a]
      let compareB = b[sortField as keyof typeof b]

      // Handle string comparison
      if (typeof compareA === "string" && typeof compareB === "string") {
        // Handle percentage strings
        if (compareA.includes("%") && compareB.includes("%")) {
          compareA = Number.parseFloat(compareA)
          compareB = Number.parseFloat(compareB)
        } else {
          compareA = compareA.toLowerCase()
          compareB = compareB.toLowerCase()
        }
      }

      if (compareA < compareB) return sortDirection === "asc" ? -1 : 1
      if (compareA > compareB) return sortDirection === "asc" ? 1 : -1
      return 0
    })

  const getPricePositionBadge = (position: string) => {
    switch (position) {
      case "competitive":
        return <Badge className="bg-green-100 text-green-700">Competitive</Badge>
      case "higher":
        return <Badge className="bg-red-100 text-red-700">Higher</Badge>
      case "lower":
        return <Badge className="bg-blue-100 text-blue-700">Lower</Badge>
      default:
        return null
    }
  }

  const getTrendBadge = (trend: string) => {
    switch (trend) {
      case "up":
        return <Badge className="bg-green-100 text-green-700">↑ Up</Badge>
      case "down":
        return <Badge className="bg-red-100 text-red-700">↓ Down</Badge>
      case "stable":
        return <Badge className="bg-gray-100 text-gray-700">→ Stable</Badge>
      default:
        return null
    }
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6">
        <div className="relative w-full sm:w-auto sm:flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search products by name or category"
            className="pl-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <Filter className="mr-2 h-4 w-4" />
                Filter
                <ChevronDown className="ml-2 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>All Categories</DropdownMenuItem>
              <DropdownMenuItem>Fruits & Vegetables</DropdownMenuItem>
              <DropdownMenuItem>Dairy & Eggs</DropdownMenuItem>
              <DropdownMenuItem>Meat & Seafood</DropdownMenuItem>
              <DropdownMenuItem>Bakery</DropdownMenuItem>
              <DropdownMenuItem>Oils & Vinegars</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="outline" size="sm">
            Export
          </Button>
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[250px]">
                <Button
                  variant="ghost"
                  className="p-0 font-medium flex items-center"
                  onClick={() => handleSort("name")}
                >
                  Product
                  <ArrowUpDown className="ml-2 h-3.5 w-3.5 text-muted-foreground" />
                </Button>
              </TableHead>
              <TableHead>
                <Button
                  variant="ghost"
                  className="p-0 font-medium flex items-center"
                  onClick={() => handleSort("category")}
                >
                  Category
                  <ArrowUpDown className="ml-2 h-3.5 w-3.5 text-muted-foreground" />
                </Button>
              </TableHead>
              <TableHead className="text-right">
                <Button
                  variant="ghost"
                  className="p-0 font-medium flex items-center justify-end"
                  onClick={() => handleSort("views")}
                >
                  Views
                  <ArrowUpDown className="ml-2 h-3.5 w-3.5 text-muted-foreground" />
                </Button>
              </TableHead>
              <TableHead className="text-right">
                <Button
                  variant="ghost"
                  className="p-0 font-medium flex items-center justify-end"
                  onClick={() => handleSort("comparisons")}
                >
                  Comparisons
                  <ArrowUpDown className="ml-2 h-3.5 w-3.5 text-muted-foreground" />
                </Button>
              </TableHead>
              <TableHead className="text-right">
                <Button
                  variant="ghost"
                  className="p-0 font-medium flex items-center justify-end"
                  onClick={() => handleSort("additions")}
                >
                  List Adds
                  <ArrowUpDown className="ml-2 h-3.5 w-3.5 text-muted-foreground" />
                </Button>
              </TableHead>
              <TableHead className="text-right">
                <Button
                  variant="ghost"
                  className="p-0 font-medium flex items-center justify-end"
                  onClick={() => handleSort("conversionRate")}
                >
                  Conversion
                  <ArrowUpDown className="ml-2 h-3.5 w-3.5 text-muted-foreground" />
                </Button>
              </TableHead>
              <TableHead>
                <Button
                  variant="ghost"
                  className="p-0 font-medium flex items-center"
                  onClick={() => handleSort("pricePosition")}
                >
                  Price Position
                  <ArrowUpDown className="ml-2 h-3.5 w-3.5 text-muted-foreground" />
                </Button>
              </TableHead>
              <TableHead>
                <Button
                  variant="ghost"
                  className="p-0 font-medium flex items-center"
                  onClick={() => handleSort("trend")}
                >
                  Trend
                  <ArrowUpDown className="ml-2 h-3.5 w-3.5 text-muted-foreground" />
                </Button>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredProducts.map((product) => (
              <TableRow key={product.id}>
                <TableCell className="font-medium">{product.name}</TableCell>
                <TableCell>{product.category}</TableCell>
                <TableCell className="text-right">{product.views.toLocaleString()}</TableCell>
                <TableCell className="text-right">{product.comparisons.toLocaleString()}</TableCell>
                <TableCell className="text-right">{product.additions.toLocaleString()}</TableCell>
                <TableCell className="text-right">{product.conversionRate}%</TableCell>
                <TableCell>{getPricePositionBadge(product.pricePosition)}</TableCell>
                <TableCell>{getTrendBadge(product.trend)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
