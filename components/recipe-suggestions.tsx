"use client"

import { useState, useRef } from "react"
import Image from "next/image"
import Link from "next/link"
import { Clock, ChevronLeft, ChevronRight, Utensils } from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

// Mock data for recipe suggestions
const mockRecipes = [
  {
    id: "1",
    title: "Mediterranean Olive Oil Pasta",
    image: "/placeholder.svg?height=200&width=300",
    prepTime: 25,
    description: "A simple and delicious pasta dish with extra virgin olive oil, garlic, and fresh herbs.",
    ingredients: ["Olive Oil", "Pasta", "Garlic", "Fresh Herbs", "Parmesan Cheese"],
    featured: true,
  },
  {
    id: "2",
    title: "Avocado Toast with Olive Oil Drizzle",
    image: "/placeholder.svg?height=200&width=300",
    prepTime: 10,
    description: "Creamy avocado toast with a drizzle of premium olive oil and a sprinkle of sea salt.",
    ingredients: ["Olive Oil", "Avocado", "Bread", "Sea Salt", "Red Pepper Flakes"],
    featured: false,
  },
  {
    id: "3",
    title: "Olive Oil Cake with Citrus",
    image: "/placeholder.svg?height=200&width=300",
    prepTime: 60,
    description: "A moist and fragrant cake made with olive oil and fresh citrus zest.",
    ingredients: ["Olive Oil", "Flour", "Sugar", "Eggs", "Citrus Zest"],
    featured: false,
  },
  {
    id: "4",
    title: "Roasted Vegetables with Olive Oil",
    image: "/placeholder.svg?height=200&width=300",
    prepTime: 40,
    description: "Seasonal vegetables roasted to perfection with olive oil and herbs.",
    ingredients: ["Olive Oil", "Mixed Vegetables", "Garlic", "Rosemary", "Thyme"],
    featured: true,
  },
  {
    id: "5",
    title: "Olive Oil and Lemon Salad Dressing",
    image: "/placeholder.svg?height=200&width=300",
    prepTime: 5,
    description: "A simple, zesty dressing perfect for any salad.",
    ingredients: ["Olive Oil", "Lemon Juice", "Dijon Mustard", "Honey", "Black Pepper"],
    featured: false,
  },
]

interface RecipeSuggestionsProps {
  productName?: string
  productId?: string
}

export default function RecipeSuggestions({ productName, productId }: RecipeSuggestionsProps) {
  const [recipes, setRecipes] = useState(mockRecipes)
  const scrollContainerRef = useRef<HTMLDivElement>(null)

  // In a real app, we would fetch recipes based on the product
  // For now, we'll just use the mock data

  const scroll = (direction: "left" | "right") => {
    if (scrollContainerRef.current) {
      const { current } = scrollContainerRef
      const scrollAmount = 300
      if (direction === "left") {
        current.scrollBy({ left: -scrollAmount, behavior: "smooth" })
      } else {
        current.scrollBy({ left: scrollAmount, behavior: "smooth" })
      }
    }
  }

  return (
    <div className="relative">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <h2 className="text-2xl font-semibold flex items-center gap-2">
          <Utensils className="h-5 w-5 text-green-600" />
          {productName ? `Recipes with ${productName}` : "Recipe Suggestions"}
        </h2>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="icon"
            className="h-9 w-9 rounded-full"
            onClick={() => scroll("left")}
            aria-label="Scroll left"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-9 w-9 rounded-full"
            onClick={() => scroll("right")}
            aria-label="Scroll right"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div
        ref={scrollContainerRef}
        className="flex snap-x snap-mandatory scroll-px-1 gap-4 overflow-x-auto px-1 pb-4 pt-1 scrollbar-hide"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {recipes.map((recipe) => (
          <Card key={recipe.id} className="flex w-72 flex-shrink-0 snap-start flex-col overflow-hidden transition-shadow hover:shadow-card-hover">
            <CardContent className="flex flex-1 flex-col p-0">
              <div className="relative h-40 w-full">
                <Image
                  src={recipe.image || "/placeholder.svg"}
                  alt={recipe.title}
                  fill
                  className="object-cover"
                />
                {recipe.featured && <Badge className="absolute top-2 right-2 bg-green-600">Featured</Badge>}
              </div>
              <div className="flex flex-1 flex-col p-4">
                <h3 className="mb-1 line-clamp-2 min-h-[3.5rem] text-lg font-medium leading-7">{recipe.title}</h3>
                <div className="flex items-center text-sm text-muted-foreground mb-2">
                  <Clock className="h-4 w-4 mr-1" />
                  <span>{recipe.prepTime} mins</span>
                </div>
                <p className="mb-4 line-clamp-2 text-sm text-muted-foreground">{recipe.description}</p>
                <Button asChild className="mt-auto w-full bg-green-600 hover:bg-green-700">
                  <Link href={`/blog/recipes/${recipe.id}`}>View Recipe</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <style jsx>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  )
}
