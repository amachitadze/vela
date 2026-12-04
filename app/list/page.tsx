import type { Metadata } from "next"
import Link from "next/link"
import { ShoppingCart, Share2, Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import ShoppingList from "@/components/shopping-list"
import CheckoutSteps from "@/components/checkout-steps"
import ClearListButton from "@/components/clear-list-button"
import RecipeSuggestions from "@/components/recipe-suggestions"

export const metadata: Metadata = {
  title: "Shopping List - Vela",
  description: "Manage your shopping list and compare prices across supermarkets",
}

export default function ListPage() {
  return (
    <div className="container mx-auto px-4 py-6 sm:py-8">
      <CheckoutSteps current={0} />
      <div className="mb-8 flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="flex items-center gap-3 text-3xl font-bold sm:text-4xl">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-green-600 text-white shadow-primary-glow">
              <ShoppingCart className="h-6 w-6" aria-hidden="true" />
            </span>
            Shopping List
          </h1>
          <p className="mt-2 text-muted-foreground">Manage your shopping list and compare prices across supermarkets</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button asChild>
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
