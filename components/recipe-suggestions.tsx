"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { Check, ChevronLeft, ChevronRight, ListChecks, ListOrdered, Utensils } from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { useAppStore } from "@/lib/store"
import { usePersistHydrated } from "@/hooks/use-persist-hydrated"
import { ingredientFor, ingredientsFromNames, pretty, type RecipeSummary } from "@/lib/recipes"

interface RecipeSuggestionsProps {
  /** Product page: recipes that use this product */
  productName?: string
  productId?: string
}

/**
 * Real recipes from TheMealDB.
 * - On a product page: recipes using that product.
 * - Elsewhere: recipes ranked by how many ingredients from your shopping list they use;
 *   Spanish dishes when the list is empty.
 */
export default function RecipeSuggestions({ productName }: RecipeSuggestionsProps) {
  const { shoppingList } = useAppStore()
  const hydrated = usePersistHydrated(useAppStore)
  const [recipes, setRecipes] = useState<RecipeSummary[] | null>(null)
  const scrollContainerRef = useRef<HTMLDivElement>(null)

  const productIngredient = productName ? ingredientFor(productName) : null
  const listIngredients = useMemo(
    () => (productName ? [] : ingredientsFromNames(shoppingList.map((i) => i.name))),
    [productName, shoppingList],
  )
  const ingredients = productIngredient ? [productIngredient] : listIngredients
  const key = ingredients.join(",")
  const ready = productName ? true : hydrated

  useEffect(() => {
    if (!ready) return
    let cancelled = false
    setRecipes(null)
    fetch(`/api/recipes?ingredients=${encodeURIComponent(key)}`)
      .then((r) => (r.ok ? r.json() : { recipes: [] }))
      .then((d) => !cancelled && setRecipes(d.recipes ?? []))
      .catch(() => !cancelled && setRecipes([]))
    return () => {
      cancelled = true
    }
  }, [key, ready])

  const title = productName
    ? productIngredient
      ? `Recipes with ${productName}`
      : "Spanish recipe ideas"
    : listIngredients.length
      ? "Recipes for your shopping list"
      : "Spanish recipe ideas"

  const scroll = (direction: "left" | "right") => {
    scrollContainerRef.current?.scrollBy({ left: direction === "left" ? -300 : 300, behavior: "smooth" })
  }

  return (
    <div className="relative">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <div>
          <h2 className="flex items-center gap-2 text-2xl font-bold sm:text-3xl">
            <Utensils className="h-5 w-5 text-green-600" aria-hidden="true" />
            {title}
          </h2>
          {!productName && listIngredients.length > 0 && (
            <p className="mt-1 text-sm text-muted-foreground">
              Using: {listIngredients.map(pretty).join(", ")}
            </p>
          )}
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="icon" className="h-9 w-9 rounded-full" onClick={() => scroll("left")} aria-label="Scroll left">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" className="h-9 w-9 rounded-full" onClick={() => scroll("right")} aria-label="Scroll right">
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div
        ref={scrollContainerRef}
        className="flex snap-x snap-mandatory scroll-px-1 gap-4 overflow-x-auto px-1 pb-4 pt-1 scrollbar-hide"
      >
        {recipes === null
          ? [0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-72 w-72 flex-shrink-0 rounded-xl" />)
          : recipes.length === 0
            ? <p className="text-muted-foreground">No recipes found right now.</p>
            : recipes.map((recipe) => (
                <Card
                  key={recipe.id}
                  className="flex w-72 flex-shrink-0 snap-start flex-col overflow-hidden transition-shadow hover:shadow-card-hover"
                >
                  <CardContent className="flex flex-1 flex-col p-0">
                    <div className="relative h-40 w-full">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={`${recipe.image}/medium`} alt="" className="h-full w-full object-cover" loading="lazy" />
                      {recipe.featured && (
                        <Badge className="absolute right-2 top-2 border-transparent bg-green-600 shadow-sm">Featured</Badge>
                      )}
                      {recipe.area && (
                        <Badge variant="outline" className="absolute left-2 top-2 border-transparent bg-white/90 text-foreground">
                          {recipe.area}
                        </Badge>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <h3 className="mb-1 line-clamp-2 min-h-[3.5rem] text-lg font-medium leading-7">{recipe.title}</h3>
                      {(recipe.steps || recipe.ingredientCount || recipe.category) && (
                        <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                          {recipe.category && <span>{recipe.category}</span>}
                          {recipe.ingredientCount ? (
                            <span className="flex items-center gap-1">
                              <ListChecks className="h-4 w-4" aria-hidden="true" />
                              {recipe.ingredientCount} ingredients
                            </span>
                          ) : null}
                          {recipe.steps ? (
                            <span className="flex items-center gap-1">
                              <ListOrdered className="h-4 w-4" aria-hidden="true" />
                              {recipe.steps} steps
                            </span>
                          ) : null}
                        </div>
                      )}
                      {recipe.description && (
                        <p className="mb-3 line-clamp-2 text-sm text-muted-foreground">{recipe.description}</p>
                      )}
                      {recipe.matched.length > 0 && (
                        <div className="mb-4 flex flex-wrap gap-1">
                          {recipe.matched.map((m) => (
                            <Badge key={m} variant="outline" className="border-green-200 bg-green-50 text-green-700">
                              <Check className="mr-1 h-3 w-3" aria-hidden="true" />
                              {pretty(m)}
                            </Badge>
                          ))}
                        </div>
                      )}
                      <Button asChild className="mt-auto w-full bg-green-600 hover:bg-green-700">
                        <Link href={`/blog/recipes/${recipe.id}`}>View Recipe</Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
      </div>
      <p className="mt-1 text-xs text-muted-foreground">
        Recipes and photos:{" "}
        <a href="https://www.themealdb.com" target="_blank" rel="noopener noreferrer" className="underline">
          TheMealDB
        </a>
      </p>
    </div>
  )
}
