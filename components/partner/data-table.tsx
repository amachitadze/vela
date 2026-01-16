"use client"

import { useState } from "react"
import { Search, Filter, ArrowUpDown } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export function PartnerDataTable() {
  const [searchQuery, setSearchQuery] = useState("")
  const [sortField, setSortField] = useState<string>("name")
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc")

  // Mock data
  const products = [
    {
      id: "1",
      name: "Organic Bananas",
      category: "Fruits",
      yourPrice: 1.99,
      mercadona: 2.19,
      carrefour: 1.89,
      lidl: 1.79,
      dia: 2.09,
    },
    {
      id: "2",
      name: "Extra Virgin Olive Oil",
      category: "Oils & Vinegars",
      yourPrice: 8.99,
      mercadona: 8.49,
      carrefour: 9.29,
      lidl: 7.99,
      dia: 9.49,
    },
    {
      id: "3",
      name: "Free Range Eggs (Dozen)",
      category: "Dairy & Eggs",
      yourPrice: 4.49,
      mercadona: 4.29,
      carrefour: 4.69,
      lidl: 4.19,
      dia: 4.59,
    },
    {
      id: "4",
      name: "Whole Grain Bread",
      category: "Bakery",
      yourPrice: 3.29,
      mercadona: 3.49,
      carrefour: 3.19,
      lidl: 2.99,
      dia: 3.39,
    },
    {
      id: "5",
      name: "Grass-Fed Ground Beef",
      category: "Meat",
      yourPrice: 7.99,
      mercadona: 8.29,
      carrefour: 7.89,
      lidl: 7.49,
      dia: 8.19,
    },
  ]

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc")
    } else {
      setSortField(field)
      setSortDirection("asc")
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
        compareA = compareA.toLowerCase()
        compareB = compareB.toLowerCase()
      }

      if (compareA < compareB) return sortDirection === "asc" ? -1 : 1
      if (compareA > compareB) return sortDirection === "asc" ? 1 : -1
      return 0
    })

  const getPriceDifference = (yourPrice: number, competitorPrice: number) => {
    const diff = ((yourPrice - competitorPrice) / competitorPrice) * 100
    const formattedDiff = Math.abs(diff).toFixed(1)

    if (diff > 0) {
      return <Badge className="bg-red-100 text-red-700">+{formattedDiff}%</Badge>
    } else if (diff < 0) {
      return <Badge className="bg-green-100 text-green-700">-{formattedDiff}%</Badge>
    } else {
      return <Badge className="bg-gray-100 text-gray-700">0%</Badge>
    }
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search products"
            className="pl-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <Button variant="outline" size="sm">
          <Filter className="mr-2 h-4 w-4" />
          Filter
        </Button>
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
                  onClick={() => handleSort("yourPrice")}
                >
                  Your Price
                  <ArrowUpDown className="ml-2 h-3.5 w-3.5 text-muted-foreground" />
                </Button>
              </TableHead>
              <TableHead className="text-right">Mercadona</TableHead>
              <TableHead className="text-right">Carrefour</TableHead>
              <TableHead className="text-right">Lidl</TableHead>
              <TableHead className="text-right">Dia</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredProducts.map((product) => (
              <TableRow key={product.id}>
                <TableCell className="font-medium">{product.name}</TableCell>
                <TableCell>{product.category}</TableCell>
                <TableCell className="text-right">€{product.yourPrice.toFixed(2)}</TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    €{product.mercadona.toFixed(2)}
                    {getPriceDifference(product.yourPrice, product.mercadona)}
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    €{product.carrefour.toFixed(2)}
                    {getPriceDifference(product.yourPrice, product.carrefour)}
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    €{product.lidl.toFixed(2)}
                    {getPriceDifference(product.yourPrice, product.lidl)}
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    €{product.dia.toFixed(2)}
                    {getPriceDifference(product.yourPrice, product.dia)}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
