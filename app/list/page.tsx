import type { Metadata } from "next"
import Link from "next/link"
import { ShoppingCart, Share2, Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import ShoppingList from "@/components/shopping-list"
import ClearListButton from "@/components/clear-list-button"
import RecipeSuggestions from "@/components/recipe-suggestions"

export const metadata: Metadata = {
  title: "Shopping List - Vela",
  description: "Manage your shopping list and compare prices across supermarkets",
}

export default function ListPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <ShoppingCart className="h-8 w-8" aria-hidden="true" />
            Shopping List
          </h1>
          <p className="text-muted-foreground">Manage your shopping list and compare prices across supermarkets</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button asChild className="bg-green-600 hover:bg-green-700">
            <Link href="/search">
              <Plus className="mr-2 h-4 w-4" />
              Add Products
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/list/share">
              <Share2 className="mr-2 h-4 w-4" />
              Share List
            </Link>
          </Button>
          <ClearListButton />
        </div>
      </div>

      <ShoppingList />

      <section className="mt-12" aria-label="Recipes for your shopping list">
        <RecipeSuggestions />
      </section>
    </div>
  )
}
