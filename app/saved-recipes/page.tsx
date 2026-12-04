"use client"

import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { BookOpen, ChefHat, Clock, Heart, Search, Star, Bookmark, Filter, X, ArrowUpDown } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { useAppStore } from "@/lib/store"
import ProtectedRoute from "@/components/protected-route"
import { Separator } from "@/components/ui/separator"
import { useToast } from "@/components/ui/use-toast"

export default function SavedRecipesPage() {
  const router = useRouter()
  const { savedRecipes, removeSavedRecipe } = useAppStore()
  const { toast } = useToast()
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [sortBy, setSortBy] = useState<string>("date")
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc")

  // Get unique categories from recipes
  const categories = ["all", ...new Set(savedRecipes.flatMap((recipe) => recipe.tags || []))]

  // Filter recipes based on search and category
  const filteredRecipes = savedRecipes.filter((recipe) => {
    const matchesSearch =
      searchQuery === "" ||
      recipe.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      recipe.description.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesCategory = selectedCategory === "all" || (recipe.tags && recipe.tags.includes(selectedCategory))

    return matchesSearch && matchesCategory
  })

  // Sort recipes
  const sortedRecipes = [...filteredRecipes].sort((a, b) => {
    if (sortBy === "title") {
      return sortOrder === "asc" ? a.title.localeCompare(b.title) : b.title.localeCompare(a.title)
    } else if (sortBy === "rating") {
      return sortOrder === "asc" ? (a.rating || 0) - (b.rating || 0) : (b.rating || 0) - (a.rating || 0)
    } else {
      // Default sort by date
      const dateA = a.date ? new Date(a.date).getTime() : 0
      const dateB = b.date ? new Date(b.date).getTime() : 0
      return sortOrder === "asc" ? dateA - dateB : dateB - dateA
    }
  })

  const handleRemoveRecipe = (recipeId: string) => {
    removeSavedRecipe(recipeId)
    toast({
      title: "Recipe removed",
      description: "The recipe has been removed from your saved recipes",
    })
  }

  const toggleSortOrder = () => {
    setSortOrder(sortOrder === "asc" ? "desc" : "asc")
  }

  return (
    <ProtectedRoute>
      <div className="container mx-auto px-4 py-6 sm:py-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl flex items-center gap-2">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-green-600 text-white shadow-primary-glow"><BookOpen className="h-6 w-6" aria-hidden="true" /></span>
              Saved Recipes
            </h1>
            <p className="mt-2 text-muted-foreground">Your collection of saved recipes</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search saved recipes..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
                  onClick={() => setSearchQuery("")}
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
            <div className="flex gap-2">
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-[130px]">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category} value={category} className="capitalize">
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="flex items-center gap-1">
                    <ArrowUpDown className="h-4 w-4 mr-1" />
                    Sort by
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    className={sortBy === "date" ? "bg-accent" : ""}
                    onClick={() => {
                      setSortBy("date")
                      toggleSortOrder()
                    }}
                  >
                    Date {sortBy === "date" && (sortOrder === "asc" ? "(Oldest)" : "(Newest)")}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className={sortBy === "title" ? "bg-accent" : ""}
                    onClick={() => {
                      setSortBy("title")
                      toggleSortOrder()
                    }}
                  >
                    Title {sortBy === "title" && (sortOrder === "asc" ? "(A-Z)" : "(Z-A)")}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className={sortBy === "rating" ? "bg-accent" : ""}
                    onClick={() => {
                      setSortBy("rating")
                      toggleSortOrder()
                    }}
                  >
                    Rating {sortBy === "rating" && (sortOrder === "asc" ? "(Low-High)" : "(High-Low)")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>

        {sortedRecipes.length === 0 ? (
          <div className="text-center py-12">
            <BookOpen className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-xl font-medium mb-2">No saved recipes yet</h2>
            <p className="text-muted-foreground mb-6">
              {searchQuery || selectedCategory !== "all"
                ? "No recipes match your search criteria. Try adjusting your filters."
                : "Save recipes you love for quick access in the future"}
            </p>
            <Link href="/blog">
              <Button >Browse Recipes</Button>
            </Link>
          </div>
        ) : (
          <>
            <p className="text-sm text-muted-foreground mb-4">
              Showing {sortedRecipes.length} {sortedRecipes.length === 1 ? "recipe" : "recipes"}
              {selectedCategory !== "all" && ` in category "${selectedCategory}"`}
              {searchQuery && ` matching "${searchQuery}"`}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {sortedRecipes.map((recipe) => (
                <Card key={recipe.id} className="flex h-full flex-col overflow-hidden rounded-3xl transition-all hover:-translate-y-1 hover:shadow-card-hover">
                  <div className="relative aspect-video w-full overflow-hidden">
                    <Image
                      src={recipe.image || "/placeholder.svg?height=200&width=400"}
                      alt={recipe.title}
                      fill
                      className="object-cover transition-transform hover:scale-105"
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute top-2 right-2 bg-white/80 hover:bg-white/90 rounded-full h-8 w-8"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleRemoveRecipe(recipe.id)
                      }}
                    >
                      <Bookmark className="h-5 w-5 fill-green-600 text-green-600" />
                    </Button>
                  </div>
                  <CardHeader className="pb-2">
                    <CardTitle className="line-clamp-2">{recipe.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="pb-2 flex-grow">
                    <p className="text-muted-foreground text-sm line-clamp-2 mb-3">{recipe.description}</p>
                    <div className="flex items-center gap-4 mb-3">
                      {recipe.totalTime && (
                        <div className="flex items-center text-sm">
                          <Clock className="h-4 w-4 mr-1 text-green-600" />
                          <span>{recipe.totalTime} min</span>
                        </div>
                      )}
                      {recipe.difficulty && (
                        <div className="flex items-center text-sm">
                          <ChefHat className="h-4 w-4 mr-1 text-green-600" />
                          <span>{recipe.difficulty}</span>
                        </div>
                      )}
                      {recipe.likes !== undefined && (
                        <div className="flex items-center text-sm">
                          <Heart className="h-4 w-4 mr-1 text-red-500" />
                          <span>{recipe.likes}</span>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center mb-2">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className="h-4 w-4"
                          fill={i < Math.floor(recipe.rating) ? "gold" : "none"}
                          color={i < Math.floor(recipe.rating) ? "gold" : "gray"}
                        />
                      ))}
                      <span className="ml-1 text-xs text-muted-foreground">({recipe.rating})</span>
                    </div>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {recipe.tags &&
                        recipe.tags.slice(0, 3).map((tag) => (
                          <Badge key={tag} variant="secondary" className="capitalize text-xs">
                            {tag}
                          </Badge>
                        ))}
                      {recipe.tags && recipe.tags.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{recipe.tags.length - 3}
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                  <Separator />
                  <CardFooter className="pt-4">
                    <Button
                      className="w-full"
                      onClick={() => router.push(`/blog/recipes/${recipe.id}`)}
                    >
                      View Recipe
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          </>
        )}
      </div>
    </ProtectedRoute>
  )
}
