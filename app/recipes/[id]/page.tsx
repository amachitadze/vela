"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { ArrowLeft, Check, ExternalLink, PlayCircle } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useAppStore } from "@/lib/store"
import { ingredientsFromNames, pretty, type RecipeDetail } from "@/lib/recipes"

export default function RecipePage() {
  const params = useParams()
  const id = Array.isArray(params.id) ? params.id[0] : (params.id as string)
  const { shoppingList } = useAppStore()
  const [recipe, setRecipe] = useState<RecipeDetail | null | undefined>(undefined)

  useEffect(() => {
    fetch(`/api/recipes/${id}`)
      .then((r) => (r.ok ? r.json() : { recipe: null }))
      .then((d) => setRecipe(d.recipe))
      .catch(() => setRecipe(null))
  }, [id])

  // Ingredients you already have on your list (matched by name)
  const onList = useMemo(() => ingredientsFromNames(shoppingList.map((i) => i.name), 20).map(pretty), [shoppingList])
  const inList = (name: string) => onList.some((w) => name.toLowerCase().includes(w) || w.includes(name.toLowerCase()))

  if (recipe === undefined) {
    return (
      <div className="container mx-auto space-y-4 px-4 py-8" aria-busy="true">
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="h-72 w-full rounded-xl" />
      </div>
    )
  }

  if (recipe === null) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <h1 className="mb-2 text-2xl font-bold">Recipe not found</h1>
        <Button asChild variant="outline">
          <Link href="/">Back to home</Link>
        </Button>
      </div>
    )
  }

  const have = recipe.ingredients.filter((i) => inList(i.name)).length

  return (
    <div className="container mx-auto px-4 py-8">
      <Link href="/list" className="mb-4 inline-flex min-h-10 items-center text-muted-foreground hover:text-foreground">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to your list
      </Link>

      <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={recipe.image} alt={recipe.title} className="w-full rounded-2xl border object-cover shadow-card" />

        <div>
          <h1 className="mb-3 text-3xl font-bold">{recipe.title}</h1>
          <div className="mb-6 flex flex-wrap gap-2">
            {recipe.area && <Badge variant="outline">{recipe.area}</Badge>}
            {recipe.category && <Badge variant="outline">{recipe.category}</Badge>}
            {have > 0 && (
              <Badge className="border-transparent bg-green-600">
                {have} of {recipe.ingredients.length} ingredients on your list
              </Badge>
            )}
          </div>

          <Card>
            <CardContent className="p-5">
              <h2 className="mb-3 text-lg font-semibold">Ingredients</h2>
              <ul className="grid gap-2 sm:grid-cols-2">
                {recipe.ingredients.map((ing) => {
                  const got = inList(ing.name)
                  return (
                    <li key={ing.name} className="flex items-start gap-2 text-sm">
                      <span
                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                          got ? "bg-green-600 text-white" : "border"
                        }`}
                        aria-hidden="true"
                      >
                        {got && <Check className="h-3 w-3" />}
                      </span>
                      <span>
                        <span className="font-medium">{ing.name}</span>
                        {ing.measure && <span className="text-muted-foreground"> · {ing.measure}</span>}
                        {got && <span className="sr-only"> (on your list)</span>}
                      </span>
                    </li>
                  )
                })}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>

      <section className="mt-10 max-w-3xl">
        <h2 className="mb-4 text-2xl font-semibold">Method</h2>
        <ol className="space-y-4">
          {recipe.instructions.map((step, i) => (
            <li key={i} className="flex gap-4">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-green-50 font-semibold text-green-700">
                {i + 1}
              </span>
              <p className="pt-1">{step}</p>
            </li>
          ))}
        </ol>

        <div className="mt-8 flex flex-wrap gap-3">
          {recipe.youtube && (
            <Button asChild variant="outline">
              <a href={recipe.youtube} target="_blank" rel="noopener noreferrer">
                <PlayCircle className="mr-2 h-4 w-4" />
                Watch video
              </a>
            </Button>
          )}
          {recipe.source && (
            <Button asChild variant="outline">
              <a href={recipe.source} target="_blank" rel="noopener noreferrer">
                Original recipe
                <ExternalLink className="ml-2 h-3 w-3" />
              </a>
            </Button>
          )}
        </div>
        <p className="mt-6 text-xs text-muted-foreground">
          Recipe and photo:{" "}
          <a href="https://www.themealdb.com" target="_blank" rel="noopener noreferrer" className="underline">
            TheMealDB
          </a>
        </p>
      </section>
    </div>
  )
}
