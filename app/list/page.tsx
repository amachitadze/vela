import type { Metadata } from "next"
import Link from "next/link"
import { ShoppingCart, Share2, Trash2, Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import ShoppingList from "@/components/shopping-list"

export const metadata: Metadata = {
  title: "Shopping List - Compare Precios",
  description: "Manage your shopping list and compare prices across supermarkets",
}

export default function ListPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <ShoppingCart className="h-8 w-8" />
            Shopping List
          </h1>
          <p className="text-muted-foreground">Manage your shopping list and compare prices across supermarkets</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Link href="/search">
            <Button className="bg-green-600 hover:bg-green-700">
              <Plus className="mr-2 h-4 w-4" />
              Add Products
            </Button>
          </Link>
          <Link href="/list/share">
            <Button variant="outline">
              <Share2 className="mr-2 h-4 w-4" />
              Share List
            </Button>
          </Link>
          <Button variant="outline" className="text-destructive hover:text-destructive">
            <Trash2 className="h-4 w-4" />
            <span className="sr-only">Clear List</span>
          </Button>
        </div>
      </div>

      <ShoppingList />
    </div>
  )
}
