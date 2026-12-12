"use client"

import type React from "react"

import { useState, useEffect, useMemo } from "react"
import { useCatalog } from "@/components/catalog-provider"
import { lowestPrice, type CatalogProduct } from "@/lib/catalog"
import { ingredientFor, type RecipeDetail } from "@/lib/recipes"
import { recipeDemoData } from "@/lib/recipe-demo"
import { useParams, useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import {
  ArrowLeft,
  Clock,
  ChefHat,
  Users,
  Star,
  Heart,
  Share2,
  MessageCircle,
  Printer,
  Bookmark,
  ShoppingCart,
  ExternalLink,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/components/ui/use-toast"
import { useAuthStore } from "@/lib/auth-store"
import { useTranslation } from "@/lib/translations"
import { useAppStore } from "@/lib/store"
import RecipeShopPanel from "@/components/recipe-shop-panel"
import PrintDocument from "@/components/print-document"

// Mock recipe data
const mockRecipes = [
  {
    id: "1",
    title: "Mediterranean Olive Oil Pasta",
    image: "https://www.themealdb.com/images/media/meals/vpcqn01763335688.jpg",
    prepTime: 15,
    cookTime: 10,
    totalTime: 25,
    servings: 4,
    difficulty: "Easy",
    description:
      "A simple and delicious pasta dish with extra virgin olive oil, garlic, and fresh herbs. Perfect for a quick weeknight dinner or a light lunch.",
    author: {
      name: "Chef Maria",
      image: "/placeholder.svg?height=50&width=50",
      verified: true,
      bio: "Professional chef specializing in Mediterranean cuisine",
    },
    date: "2023-04-15",
    tags: ["pasta", "mediterranean", "quick", "vegetarian"],
    featured: true,
    promoted: true,
    ingredients: [
      "400g spaghetti or linguine",
      "1/2 cup extra virgin olive oil",
      "6 cloves garlic, thinly sliced",
      "1/2 teaspoon red pepper flakes",
      "1/4 cup fresh parsley, chopped",
      "2 tablespoons fresh basil, chopped",
      "Zest of 1 lemon",
      "2 tablespoons lemon juice",
      "1/2 cup grated Parmesan cheese",
      "Salt and freshly ground black pepper to taste",
    ],
    instructions: [
      "Bring a large pot of salted water to a boil. Cook pasta according to package instructions until al dente.",
      "While pasta is cooking, heat olive oil in a large skillet over medium-low heat.",
      "Add sliced garlic and red pepper flakes to the oil and cook gently until garlic is golden but not browned, about 2-3 minutes.",
      "Reserve 1/2 cup of pasta cooking water, then drain the pasta.",
      "Add the pasta to the skillet with the garlic oil, along with the reserved pasta water, lemon zest, and lemon juice. Toss to coat.",
      "Remove from heat and add the fresh herbs and Parmesan cheese. Toss again until well combined.",
      "Season with salt and freshly ground black pepper to taste.",
      "Serve immediately with additional Parmesan cheese if desired.",
    ],
    nutritionInfo: {
      calories: 450,
      fat: 22,
      carbs: 52,
      protein: 12,
      fiber: 3,
      sugar: 2,
    },
    tips: [
      "For the best flavor, use high-quality extra virgin olive oil.",
      "Don't overcook the garlic as it can become bitter.",
      "This dish is best served immediately while hot.",
      "For a protein boost, add grilled chicken or shrimp.",
    ],
    rating: 4.8,
    likes: 128,
    reviews: [
      {
        id: "r1",
        user: {
          name: "Laura M.",
          image: "/placeholder.svg?height=40&width=40",
        },
        rating: 5,
        comment: "Absolutely delicious! So simple yet so flavorful. This will be a regular in our house.",
        date: "2023-05-10",
      },
      {
        id: "r2",
        user: {
          name: "David K.",
          image: "/placeholder.svg?height=40&width=40",
        },
        rating: 4,
        comment: "Great recipe! I added some cherry tomatoes and it was perfect.",
        date: "2023-04-28",
      },
      {
        id: "r3",
        user: {
          name: "Sofia R.",
          image: "/placeholder.svg?height=40&width=40",
        },
        rating: 5,
        comment: "So easy and tasty! My kids loved it too.",
        date: "2023-04-20",
      },
    ],
    relatedProducts: [
      {
        id: "p1",
        name: "Premium Extra Virgin Olive Oil",
        image: "/placeholder.svg?height=100&width=100",
        price: 12.99,
        url: "/product/1",
      },
      {
        id: "p2",
        name: "Organic Spaghetti",
        image: "/placeholder.svg?height=100&width=100",
        price: 3.49,
        url: "/product/2",
      },
      {
        id: "p3",
        name: "Parmesan Cheese",
        image: "/placeholder.svg?height=100&width=100",
        price: 5.99,
        url: "/product/3",
      },
    ],
  },
]

// Real recipes (TheMealDB) shown with the same blog layout. Time, servings, nutrition, tips,
// rating and reviews are DEMO values from lib/recipe-demo.ts (the source doesn't have them).
function fromMealDb(d: RecipeDetail) {
  const steps = d.instructions.length
  const n = d.ingredients.length
  const difficulty = steps <= 5 && n <= 8 ? "Easy" : steps <= 9 && n <= 13 ? "Medium" : "Advanced"
  const first = (d.instructions[0] || "").split(/(?<=[.!?])\s/)[0]
  const demo = recipeDemoData({ id: d.id, category: d.category, steps, ingredients: n })
  return {
    id: d.id,
    source: "themealdb",
    title: d.title,
    image: d.image,
    totalTime: demo.totalTime,
    servings: demo.servings,
    difficulty,
    description: [d.area && `A ${d.area} ${(d.category || "dish").toLowerCase()} recipe.`, first].filter(Boolean).join(" "),
    author: { name: "Vela Kitchen", image: "/placeholder-user.jpg", verified: true, bio: "Recipe and photo from TheMealDB, adapted by Vela" },
    tags: [d.category, d.area].filter(Boolean),
    ingredients: d.ingredients.map((i) => [i.measure, i.name].filter(Boolean).join(" ")),
    ingredientNames: d.ingredients.map((i) => i.name),
    instructions: d.instructions,
    nutritionInfo: demo.nutritionInfo,
    tips: demo.tips,
    youtube: d.youtube,
    sourceUrl: d.source,
    rating: demo.rating,
    likes: demo.likes,
    reviews: demo.reviews,
    relatedProducts: [],
  }
}

/** Catalog products for the recipe's ingredients (cheapest per ingredient, priced first). */
function productsForRecipe(names: string[], catalog: CatalogProduct[]) {
  const wanted = new Set(names.map((n) => ingredientFor(n)).filter(Boolean) as string[])
  const best = new Map<string, CatalogProduct>()
  for (const p of catalog) {
    const ing = ingredientFor(p.name)
    if (!ing || !wanted.has(ing)) continue
    const cur = best.get(ing)
    const price = p.prices.length ? lowestPrice(p) : Infinity
    const curPrice = cur && cur.prices.length ? lowestPrice(cur) : Infinity
    if (!cur || price < curPrice) best.set(ing, p)
  }
  return [...best.values()].slice(0, 6)
}

export default function RecipePage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const { isAuthenticated, user } = useAuthStore()
  const { t } = useTranslation()
  const { addToSavedRecipes, isSavedRecipe, removeSavedRecipe, addToShoppingList } = useAppStore()
  const { products: catalogProducts } = useCatalog()
  const [recipe, setRecipe] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [userRating, setUserRating] = useState(0)
  const [comment, setComment] = useState("")
  const [isFavorite, setIsFavorite] = useState(false)
  const [isSaved, setIsSaved] = useState(false)
  const [likeCount, setLikeCount] = useState(0)

  useEffect(() => {
    let cancelled = false
    const id = String(params.id)
    const show = (found: any) => {
      if (cancelled) return
      setRecipe(found)
      if (found) {
        setLikeCount(found.likes || 0)
        if (isAuthenticated) setIsSaved(isSavedRecipe(found.id))
      }
      setLoading(false)
    }
    // Vela blog recipes
    const blog = mockRecipes.find((r) => r.id === id)
    if (blog) {
      show(blog)
    } else if (/^\d{4,8}$/.test(id)) {
      // Real recipes (TheMealDB)
      fetch(`/api/recipes/${id}`)
        .then((r) => (r.ok ? r.json() : { recipe: null }))
        .then((d) => show(d.recipe ? fromMealDb(d.recipe) : null))
        .catch(() => show(null))
    } else {
      show(null)
    }
    return () => {
      cancelled = true
    }
  }, [params.id, isAuthenticated, isSavedRecipe])

  // Products that sell this recipe: real catalog matches; blog recipes fall back to their own list
  const related = useMemo(() => {
    if (!recipe) return []
    const names: string[] = recipe.ingredientNames ?? recipe.ingredients ?? []
    const matched = productsForRecipe(names, catalogProducts).map((p) => {
      const cheapest = p.prices.length ? p.prices.reduce((a, b) => (b.price < a.price ? b : a)) : null
      return { id: p.id, name: p.name, image: p.image, price: cheapest?.price ?? null, store: cheapest?.store ?? null, url: `/product/${p.id}`, product: p }
    })
    if (matched.length) return matched
    return (recipe.relatedProducts ?? []).map((p: any) => ({ ...p, store: p.store ?? null, product: null }))
  }, [recipe, catalogProducts])

  const handleRating = (rating: number) => {
    if (!isAuthenticated) {
      toast({
        title: "Authentication required",
        description: "Please log in to rate recipes",
        variant: "destructive",
      })
      return
    }
    setUserRating(rating)
  }

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault()
    if (!isAuthenticated) {
      toast({
        title: "Authentication required",
        description: "Please log in to comment",
        variant: "destructive",
      })
      return
    }
    if (!comment.trim()) {
      toast({
        title: "Empty comment",
        description: "Please write something before submitting",
        variant: "destructive",
      })
      return
    }

    // In a real app, we would send this to an API
    toast({
      title: "Comment submitted",
      description: "Your comment has been posted successfully",
    })
    setComment("")
  }

  const toggleFavorite = () => {
    if (!isAuthenticated) {
      toast({
        title: "Authentication required",
        description: "Please log in to like recipes",
        variant: "destructive",
      })
      return
    }

    const newIsFavorite = !isFavorite
    setIsFavorite(newIsFavorite)

    // Update like count
    setLikeCount((prevCount) => (newIsFavorite ? prevCount + 1 : prevCount - 1))

    toast({
      title: newIsFavorite ? "Recipe liked" : "Like removed",
      description: newIsFavorite ? "You liked this recipe" : "You removed your like from this recipe",
    })
  }

  const toggleSaved = () => {
    if (!isAuthenticated) {
      toast({
        title: "Authentication required",
        description: "Please log in to save recipes",
        variant: "destructive",
      })
      return
    }

    const newIsSaved = !isSaved
    setIsSaved(newIsSaved)

    if (recipe) {
      if (newIsSaved) {
        addToSavedRecipes(recipe)
        toast({
          title: "Recipe saved",
          description: "This recipe has been added to your saved recipes",
        })
      } else {
        removeSavedRecipe(recipe.id)
        toast({
          title: "Recipe removed",
          description: "This recipe has been removed from your saved recipes",
        })
      }
    }
  }

  const addIngredientsToList = () => {
    const sellable = related.filter((r: any) => r.product)
    if (sellable.length === 0) {
      toast({ title: "No matching products yet", description: "We couldn't find these ingredients in the catalog." })
      return
    }
    sellable.forEach((r: any) => addToShoppingList(r.product, 1))
    toast({
      title: "Ingredients added",
      description: `${sellable.length} product${sellable.length === 1 ? "" : "s"} added to your shopping list at the best price.`,
    })
  }

  const printRecipe = () => {
    window.print()
  }

  if (loading) {
    return <div className="container mx-auto px-4 py-8">{t ? t("common.loading") : "Loading..."}</div>
  }

  if (!recipe) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold">{t ? t("common.not_found") : "Recipe not found"}</h1>
        <Link href="/blog" className="text-green-600 hover:underline">
          {t ? t("common.back") : "Back to blog"}
        </Link>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-6 sm:py-8">
      <PrintDocument
        title={recipe.title}
        subtitle={[
          recipe.totalTime ? `${recipe.totalTime} min` : null,
          recipe.difficulty,
          recipe.servings ? `${recipe.servings} servings` : null,
        ]
          .filter(Boolean)
          .join(" · ")}
        note="Recipe from Vela. Ingredient amounts and times are as given by the recipe's author."
      >
        {recipe.description && <p className="mb-4">{recipe.description}</p>}
        <section className="mb-5 break-inside-avoid">
          <h2 className="mb-2 border-b pb-1 text-[13pt] font-bold">
            {recipe.servings ? `Ingredients (${recipe.servings} servings)` : "Ingredients"}
          </h2>
          <ul className="columns-2 gap-8">
            {recipe.ingredients.map((ingredient: string, index: number) => (
              <li key={index} className="mb-1 flex items-start gap-2 break-inside-avoid">
                <span className="mt-[3px] inline-block h-3 w-3 shrink-0 border border-black" />
                <span>{ingredient}</span>
              </li>
            ))}
          </ul>
        </section>
        <section className="mb-5">
          <h2 className="mb-2 border-b pb-1 text-[13pt] font-bold">Method</h2>
          <ol className="space-y-2">
            {recipe.instructions.map((instruction: string, index: number) => (
              <li key={index} className="flex gap-3 break-inside-avoid">
                <span className="w-5 shrink-0 font-bold">{index + 1}.</span>
                <span>{instruction}</span>
              </li>
            ))}
          </ol>
        </section>
        {recipe.tips && recipe.tips.length > 0 && (
          <section className="mb-5 break-inside-avoid">
            <h2 className="mb-2 border-b pb-1 text-[13pt] font-bold">Tips</h2>
            <ul className="list-disc space-y-1 pl-5">
              {recipe.tips.map((tip: string, index: number) => (
                <li key={index}>{tip}</li>
              ))}
            </ul>
          </section>
        )}
        {recipe.nutritionInfo && (
          <section className="break-inside-avoid">
            <h2 className="mb-2 border-b pb-1 text-[13pt] font-bold">Nutrition</h2>
            <p>
              {recipe.nutritionInfo.calories} kcal · fat {recipe.nutritionInfo.fat} g · carbs {recipe.nutritionInfo.carbs} g · protein{" "}
              {recipe.nutritionInfo.protein} g · fibre {recipe.nutritionInfo.fiber} g · sugar {recipe.nutritionInfo.sugar} g
            </p>
          </section>
        )}
        {recipe.sourceUrl && <p className="mt-4 text-[9pt] text-neutral-700">Original recipe: {recipe.sourceUrl}</p>}
      </PrintDocument>

      <Link href="/blog" className="mb-6 inline-flex items-center rounded-full pr-3 text-muted-foreground hover:text-foreground">
        <ArrowLeft className="mr-2 h-4 w-4" />
        {t ? t("common.back") : "Back to blog"}
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        <div className="lg:col-span-2">
          <div className="relative mb-6 aspect-video w-full overflow-hidden rounded-3xl shadow-soft">
            <Image src={recipe.image || "/placeholder.svg"} alt={recipe.title} fill priority sizes="(max-width: 1024px) 100vw, 66vw" className="object-cover" />
          </div>

          <div className="flex flex-wrap items-center justify-between mb-6">
            <h1 className="mb-2 w-full text-3xl font-bold sm:text-4xl">{recipe.title}</h1>

            <div className="flex items-center">
              <div className="flex items-center mr-4">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className="h-5 w-5"
                    fill={i < Math.floor(recipe.rating) ? "gold" : "none"}
                    color={i < Math.floor(recipe.rating) ? "gold" : "gray"}
                  />
                ))}
                <span className="ml-2 text-sm font-medium">{recipe.rating}</span>
              </div>
              <span className="text-sm text-muted-foreground">({recipe.reviews.length} reviews)</span>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Button variant="outline" size="sm" onClick={toggleFavorite} className="flex items-center gap-1">
                <Heart className={`h-4 w-4 ${isFavorite ? "fill-red-500 text-red-500" : ""}`} />
                <span className="font-medium">{likeCount}</span>
              </Button>
              <Button variant="outline" size="sm" onClick={toggleSaved}>
                <Bookmark className={`mr-2 h-4 w-4 ${isSaved ? "fill-green-500 text-green-500" : ""}`} />
                {isSaved ? "Saved" : "Save"}
              </Button>
              <Button variant="outline" size="sm" onClick={printRecipe}>
                <Printer className="mr-2 h-4 w-4" />
                Print
              </Button>
              <Button variant="outline" size="sm">
                <Share2 className="mr-2 h-4 w-4" />
                Share
              </Button>
            </div>
          </div>

          <div className="mb-6 grid grid-cols-3 gap-2 sm:gap-3">
            <div className="flex items-center rounded-2xl bg-green-50 p-3 ring-1 ring-green-100">
              <Clock className="h-5 w-5 mr-2 text-green-600" />
              <div>
                <p className="text-sm font-medium">{recipe.totalTime ? "Total Time" : "Method"}</p>
                <p className="text-sm">{recipe.totalTime ? `${recipe.totalTime} mins` : `${recipe.instructions.length} steps`}</p>
              </div>
            </div>
            <div className="flex items-center rounded-2xl bg-green-50 p-3 ring-1 ring-green-100">
              <ChefHat className="h-5 w-5 mr-2 text-green-600" />
              <div>
                <p className="text-sm font-medium">Difficulty</p>
                <p className="text-sm">{recipe.difficulty}</p>
              </div>
            </div>
            <div className="flex items-center rounded-2xl bg-green-50 p-3 ring-1 ring-green-100">
              <Users className="h-5 w-5 mr-2 text-green-600" />
              <div>
                <p className="text-sm font-medium">{recipe.servings ? "Servings" : "Ingredients"}</p>
                <p className="text-sm">{recipe.servings ?? recipe.ingredients.length}</p>
              </div>
            </div>
          </div>

          <div className="mb-8">
            <p className="mb-4 text-lg text-foreground/80">{recipe.description}</p>
            <div className="flex items-center mb-6">
              <div className="relative h-10 w-10 rounded-full overflow-hidden mr-3">
                <Image
                  src={recipe.author.image || "/placeholder.svg"}
                  alt={recipe.author.name}
                  fill
                  className="object-cover"
                />
              </div>
              <div>
                <div className="font-medium flex items-center">
                  {recipe.author.name}
                  {recipe.author.verified && (
                    <Badge variant="outline" className="ml-1 h-4 px-1 text-xs bg-blue-50 text-blue-600 border-blue-200">
                      ✓
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">{recipe.author.bio}</p>
              </div>
            </div>
          </div>

          <Tabs defaultValue="instructions" className="mb-8">
            <TabsList className="max-w-full overflow-x-auto">
              <TabsTrigger value="instructions">Instructions</TabsTrigger>
              <TabsTrigger value="ingredients">Ingredients</TabsTrigger>
              <TabsTrigger value="nutrition">Nutrition</TabsTrigger>
              <TabsTrigger value="tips">Chef's Tips</TabsTrigger>
            </TabsList>
            <TabsContent value="instructions" className="mt-3 rounded-2xl border bg-white p-5 shadow-card">
              <ol className="space-y-4">
                {recipe.instructions.map((instruction: string, index: number) => (
                  <li key={index} className="flex gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-green-600 text-sm font-bold text-white">
                      {index + 1}
                    </span>
                    <span className="pt-0.5">{instruction}</span>
                  </li>
                ))}
              </ol>
            </TabsContent>
            <TabsContent value="ingredients" className="mt-3 rounded-2xl border bg-white p-5 shadow-card">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-medium">{recipe.servings ? `Ingredients for ${recipe.servings} servings` : "Ingredients"}</h3>
                <Button onClick={addIngredientsToList}>
                  <ShoppingCart className="mr-2 h-4 w-4" />
                  Add to Shopping List
                </Button>
              </div>
              <ul className="space-y-2">
                {recipe.ingredients.map((ingredient: string, index: number) => (
                  <li key={index} className="flex items-center">
                    <div className="h-2 w-2 rounded-full bg-green-500 mr-3"></div>
                    {ingredient}
                  </li>
                ))}
              </ul>
            </TabsContent>
            <TabsContent value="nutrition" className="mt-3 rounded-2xl border bg-white p-5 shadow-card">
              {!recipe.nutritionInfo ? (
                <p className="text-sm text-muted-foreground">
                  Nutrition facts aren&apos;t available for this recipe. Open each product below to see its Nutri-Score and
                  nutrition per 100 g.
                </p>
              ) : (
              <>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="rounded-2xl bg-green-50 p-3 ring-1 ring-green-100">
                  <p className="text-sm text-muted-foreground">Calories</p>
                  <p className="text-lg font-bold">{recipe.nutritionInfo.calories} kcal</p>
                </div>
                <div className="rounded-2xl bg-green-50 p-3 ring-1 ring-green-100">
                  <p className="text-sm text-muted-foreground">Fat</p>
                  <p className="text-lg font-bold">{recipe.nutritionInfo.fat}g</p>
                </div>
                <div className="rounded-2xl bg-green-50 p-3 ring-1 ring-green-100">
                  <p className="text-sm text-muted-foreground">Carbs</p>
                  <p className="text-lg font-bold">{recipe.nutritionInfo.carbs}g</p>
                </div>
                <div className="rounded-2xl bg-green-50 p-3 ring-1 ring-green-100">
                  <p className="text-sm text-muted-foreground">Protein</p>
                  <p className="text-lg font-bold">{recipe.nutritionInfo.protein}g</p>
                </div>
                <div className="rounded-2xl bg-green-50 p-3 ring-1 ring-green-100">
                  <p className="text-sm text-muted-foreground">Fiber</p>
                  <p className="text-lg font-bold">{recipe.nutritionInfo.fiber}g</p>
                </div>
                <div className="rounded-2xl bg-green-50 p-3 ring-1 ring-green-100">
                  <p className="text-sm text-muted-foreground">Sugar</p>
                  <p className="text-lg font-bold">{recipe.nutritionInfo.sugar}g</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mt-4">
                * Percent Daily Values are based on a 2,000 calorie diet. Your daily values may be higher or lower
                depending on your calorie needs.
              </p>
              </>
              )}
            </TabsContent>
            <TabsContent value="tips" className="mt-3 rounded-2xl border bg-white p-5 shadow-card">
              {recipe.tips.length === 0 && (
                <p className="mb-3 text-sm text-muted-foreground">No chef&apos;s tips for this recipe yet — share yours in the reviews below.</p>
              )}
              {(recipe.youtube || recipe.sourceUrl) && (
                <div className="mb-4 text-sm">
                  <div className="flex flex-wrap gap-2">
                    {recipe.youtube && (
                      <Button asChild variant="outline" size="sm">
                        <a href={recipe.youtube} target="_blank" rel="noopener noreferrer">Watch the video</a>
                      </Button>
                    )}
                    {recipe.sourceUrl && (
                      <Button asChild variant="outline" size="sm">
                        <a href={recipe.sourceUrl} target="_blank" rel="noopener noreferrer">Original recipe</a>
                      </Button>
                    )}
                  </div>
                </div>
              )}
              <ul className="space-y-3">
                {recipe.tips.map((tip: string, index: number) => (
                  <li key={index} className="flex items-start">
                    <ChefHat className="h-5 w-5 mr-2 text-green-600 mt-0.5" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </TabsContent>
          </Tabs>

          <div className="mb-8">
            <h2 className="mb-4 text-2xl font-bold sm:text-3xl">Reviews</h2>
            <div className="mb-6">
              <div className="flex items-center mb-4">
                <h3 className="font-medium mr-4">Rate this recipe:</h3>
                <div className="flex">
                  {[1, 2, 3, 4, 5].map((rating) => (
                    <button key={rating} type="button" onClick={() => handleRating(rating)} className="p-1">
                      <Star
                        className="h-6 w-6"
                        fill={rating <= userRating ? "gold" : "none"}
                        color={rating <= userRating ? "gold" : "gray"}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <form onSubmit={handleSubmitComment}>
                <Textarea
                  placeholder="Share your thoughts or modifications..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="mb-2"
                />
                <Button type="submit">
                  <MessageCircle className="mr-2 h-4 w-4" />
                  Post Comment
                </Button>
              </form>
            </div>
            <Separator className="my-6" />
            <div className="space-y-6">
              {recipe.reviews.length === 0 && (
                <p className="text-sm text-muted-foreground">No reviews yet. Be the first to rate this recipe.</p>
              )}
              {recipe.reviews.map((review: any) => (
                <div key={review.id} className="border-b pb-6 last:border-0">
                  <div className="flex items-center mb-2">
                    <div className="relative h-8 w-8 rounded-full overflow-hidden mr-3">
                      <Image
                        src={review.user.image || "/placeholder.svg"}
                        alt={review.user.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <p className="font-medium">{review.user.name}</p>
                      <p className="text-xs text-muted-foreground">{review.date}</p>
                    </div>
                  </div>
                  <div className="flex mb-2">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className="h-4 w-4"
                        fill={i < review.rating ? "gold" : "none"}
                        color={i < review.rating ? "gold" : "gray"}
                      />
                    ))}
                  </div>
                  <p>{review.comment}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="sticky top-24">
            <RecipeShopPanel items={related} servings={typeof recipe.servings === "number" ? recipe.servings : undefined} />

            <div className="rounded-3xl border border-border/70 bg-white p-5 shadow-card sm:p-6">
              <h3 className="mb-4 text-lg font-bold">Tags</h3>
              <div className="flex flex-wrap gap-2">
                {recipe.tags.map((tag: string) => (
                  <Badge key={tag} variant="secondary" className="capitalize">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="h-16 lg:hidden" aria-hidden="true" />
    </div>
  )
}
