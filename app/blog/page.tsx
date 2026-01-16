"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import {
  Search,
  Filter,
  Clock,
  ChevronDown,
  Plus,
  X,
  Droplet,
  Utensils,
  Soup,
  Egg,
  Drumstick,
  Apple,
  Flower,
  Leaf,
  Milk,
  Cookie,
  SatelliteIcon as Salt,
  CitrusIcon as Lemon,
  Bean,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { useTranslation } from "@/lib/translations"
import { PERMISSIONS, useAuthStore } from "@/lib/auth-store"

// Mock data for blog posts
const mockRecipes = [
  {
    id: "1",
    title: "Mediterranean Olive Oil Pasta",
    image: "/placeholder.svg?height=200&width=300",
    prepTime: 25,
    description: "A simple and delicious pasta dish with extra virgin olive oil, garlic, and fresh herbs.",
    author: {
      name: "Chef Maria",
      image: "/placeholder.svg?height=50&width=50",
      verified: true,
    },
    date: "2023-04-15",
    tags: ["pasta", "mediterranean", "quick", "vegetarian"],
    featured: true,
    promoted: true,
    ingredients: ["Olive Oil", "Pasta", "Garlic", "Fresh Herbs", "Parmesan Cheese"],
  },
  {
    id: "2",
    title: "Avocado Toast with Olive Oil Drizzle",
    image: "/placeholder.svg?height=200&width=300",
    prepTime: 10,
    description: "Creamy avocado toast with a drizzle of premium olive oil and a sprinkle of sea salt.",
    author: {
      name: "Nutritionist Ana",
      image: "/placeholder.svg?height=50&width=50",
      verified: true,
    },
    date: "2023-04-10",
    tags: ["breakfast", "healthy", "quick", "vegetarian"],
    featured: false,
    promoted: false,
    ingredients: ["Olive Oil", "Avocado", "Bread", "Sea Salt", "Red Pepper Flakes"],
  },
  {
    id: "3",
    title: "Olive Oil Cake with Citrus",
    image: "/placeholder.svg?height=200&width=300",
    prepTime: 60,
    description: "A moist and fragrant cake made with olive oil and fresh citrus zest.",
    author: {
      name: "Baker Pablo",
      image: "/placeholder.svg?height=50&width=50",
      verified: false,
    },
    date: "2023-03-25",
    tags: ["dessert", "baking", "citrus"],
    featured: false,
    promoted: true,
    ingredients: ["Olive Oil", "Flour", "Sugar", "Eggs", "Citrus Zest"],
  },
  {
    id: "4",
    title: "Roasted Vegetables with Olive Oil",
    image: "/placeholder.svg?height=200&width=300",
    prepTime: 40,
    description: "Seasonal vegetables roasted to perfection with olive oil and herbs.",
    author: {
      name: "Chef Maria",
      image: "/placeholder.svg?height=50&width=50",
      verified: true,
    },
    date: "2023-03-15",
    tags: ["vegetables", "healthy", "dinner", "vegan"],
    featured: true,
    promoted: false,
    ingredients: ["Olive Oil", "Mixed Vegetables", "Garlic", "Rosemary", "Thyme"],
  },
  {
    id: "5",
    title: "Olive Oil and Lemon Salad Dressing",
    image: "/placeholder.svg?height=200&width=300",
    prepTime: 5,
    description: "A simple, zesty dressing perfect for any salad.",
    author: {
      name: "Nutritionist Ana",
      image: "/placeholder.svg?height=50&width=50",
      verified: true,
    },
    date: "2023-03-10",
    tags: ["dressing", "quick", "healthy", "vegan"],
    featured: false,
    promoted: false,
    ingredients: ["Olive Oil", "Lemon Juice", "Dijon Mustard", "Honey", "Black Pepper"],
  },
  {
    id: "6",
    title: "Spanish Tortilla with Olive Oil",
    image: "/placeholder.svg?height=200&width=300",
    prepTime: 35,
    description: "A traditional Spanish omelette made with potatoes, eggs, and olive oil.",
    author: {
      name: "Chef Carlos",
      image: "/placeholder.svg?height=50&width=50",
      verified: true,
    },
    date: "2023-03-05",
    tags: ["spanish", "eggs", "breakfast", "dinner"],
    featured: false,
    promoted: true,
    ingredients: ["Olive Oil", "Potatoes", "Eggs", "Onion", "Salt"],
  },
]

// Common ingredients for the "My Fridge" feature
const commonIngredients = [
  "Olive Oil",
  "Pasta",
  "Rice",
  "Eggs",
  "Chicken",
  "Beef",
  "Pork",
  "Tomatoes",
  "Onions",
  "Garlic",
  "Potatoes",
  "Carrots",
  "Bell Peppers",
  "Broccoli",
  "Spinach",
  "Lettuce",
  "Cheese",
  "Milk",
  "Butter",
  "Yogurt",
  "Bread",
  "Flour",
  "Sugar",
  "Salt",
  "Pepper",
  "Lemon",
  "Lime",
  "Avocado",
  "Beans",
  "Chickpeas",
]

// Function to get appropriate icon for each ingredient
const getIngredientIcon = (ingredient: string) => {
  switch (ingredient.toLowerCase()) {
    case "olive oil":
      return <Droplet className="h-3 w-3" />
    case "pasta":
      return <Utensils className="h-3 w-3" />
    case "rice":
      return <Soup className="h-3 w-3" />
    case "eggs":
      return <Egg className="h-3 w-3" />
    case "chicken":
    case "beef":
    case "pork":
      return <Drumstick className="h-3 w-3" />
    case "tomatoes":
      return <Apple className="h-3 w-3" />
    case "onions":
    case "garlic":
      return <Flower className="h-3 w-3" />
    case "potatoes":
    case "carrots":
    case "bell peppers":
    case "broccoli":
    case "spinach":
    case "lettuce":
      return <Leaf className="h-3 w-3" />
    case "cheese":
    case "milk":
    case "butter":
    case "yogurt":
      return <Milk className="h-3 w-3" />
    case "bread":
    case "flour":
      return <Cookie className="h-3 w-3" />
    case "sugar":
    case "salt":
    case "pepper":
      return <Salt className="h-3 w-3" />
    case "lemon":
    case "lime":
    case "avocado":
      return <Lemon className="h-3 w-3" />
    case "beans":
    case "chickpeas":
      return <Bean className="h-3 w-3" />
    default:
      return <Utensils className="h-3 w-3" />
  }
}

export default function BlogPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [myIngredients, setMyIngredients] = useState<string[]>([])
  const [newIngredient, setNewIngredient] = useState("")
  const [showMyFridge, setShowMyFridge] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [filterOpen, setFilterOpen] = useState(false)
  const { t } = useTranslation()
  const { hasPermission } = useAuthStore()
  const canAddRecipe = hasPermission(PERMISSIONS.ADD_RECIPE)

  // Check if device is mobile
  useEffect(() => {
    const checkIfMobile = () => {
      setIsMobile(window.innerWidth < 768)
    }

    checkIfMobile()
    window.addEventListener("resize", checkIfMobile)

    return () => {
      window.removeEventListener("resize", checkIfMobile)
    }
  }, [])

  const filteredRecipes = mockRecipes.filter((recipe) => {
    // Filter by search query
    if (
      searchQuery &&
      !recipe.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !recipe.description.toLowerCase().includes(searchQuery.toLowerCase())
    ) {
      return false
    }

    // Filter by selected tags
    if (selectedTags.length > 0 && !selectedTags.some((tag) => recipe.tags.includes(tag))) {
      return false
    }

    // Filter by ingredients in "My Fridge"
    if (showMyFridge && myIngredients.length > 0) {
      // Check if the recipe contains at least one ingredient from "My Fridge"
      return recipe.ingredients.some((ingredient) =>
        myIngredients.some((myIngredient) => ingredient.toLowerCase().includes(myIngredient.toLowerCase())),
      )
    }

    return true
  })

  const allTags = Array.from(new Set(mockRecipes.flatMap((recipe) => recipe.tags)))

  const handleTagSelect = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter((t) => t !== tag))
    } else {
      setSelectedTags([...selectedTags, tag])
    }
  }

  const handleAddIngredient = () => {
    if (newIngredient && !myIngredients.includes(newIngredient)) {
      setMyIngredients([...myIngredients, newIngredient])
      setNewIngredient("")
    }
  }

  const handleRemoveIngredient = (ingredient: string) => {
    setMyIngredients(myIngredients.filter((i) => i !== ingredient))
  }

  const applyFilters = () => {
    // No need to do anything special here since the selectedTags state
    // is already being updated when checkboxes are clicked
    setFilterOpen(false)
  }

  const resetFilters = () => {
    setSelectedTags([])
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold">{t ? t("blog.title") : "Culinary Blog"}</h1>
          <p className="text-muted-foreground">
            {t ? t("blog.subtitle") : "Discover delicious recipes and cooking tips"}
          </p>
        </div>
        <div className="flex gap-2">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                {t ? t("blog.my_fridge") : "My Fridge"}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{t ? t("blog.my_fridge") : "My Fridge"}</DialogTitle>
                <DialogDescription>Add ingredients to fridge</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="flex gap-2">
                  <Input
                    placeholder="Add ingredients"
                    value={newIngredient}
                    onChange={(e) => setNewIngredient(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleAddIngredient()
                      }
                    }}
                  />
                  <Button onClick={handleAddIngredient}>{t ? t("common.add") : "Add"}</Button>
                </div>

                <div className="flex flex-wrap gap-2 mt-4">
                  {myIngredients.map((ingredient) => (
                    <Badge key={ingredient} variant="secondary" className="flex items-center gap-1">
                      {ingredient}
                      <X className="h-3 w-3 cursor-pointer" onClick={() => handleRemoveIngredient(ingredient)} />
                    </Badge>
                  ))}
                </div>

                <div className="border-t pt-4">
                  <h4 className="text-sm font-medium mb-2">Common Ingredients</h4>
                  <div className="flex flex-wrap gap-2">
                    {commonIngredients.map((ingredient) => (
                      <Badge
                        key={ingredient}
                        variant="outline"
                        className="cursor-pointer flex items-center gap-1"
                        onClick={() => {
                          if (!myIngredients.includes(ingredient)) {
                            setMyIngredients([...myIngredients, ingredient])
                          }
                        }}
                      >
                        {getIngredientIcon(ingredient)}
                        {ingredient}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button
                  onClick={() => {
                    setShowMyFridge(myIngredients.length > 0)
                  }}
                  className="bg-green-600 hover:bg-green-700"
                >
                  Find matching recipes
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {canAddRecipe && (
            <Link href="/blog/new">
              <Button className="bg-green-600 hover:bg-green-700">
                <Plus className="mr-2 h-4 w-4" />
                {t ? t("blog.new_recipe") : "New Recipe"}
              </Button>
            </Link>
          )}
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-6 mb-8">
        <div className="w-full md:w-2/3">
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search recipes..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
        <div className="w-full md:w-1/3 flex gap-2">
          {isMobile ? (
            // Mobile filter sheet - IMPROVED
            <Sheet open={filterOpen} onOpenChange={setFilterOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" className="w-full flex items-center justify-center">
                  <Filter className="mr-2 h-4 w-4" />
                  {t ? t("common.filter") : "Filter"}
                  {selectedTags.length > 0 && (
                    <Badge variant="secondary" className="ml-2">
                      {selectedTags.length}
                    </Badge>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[85vw] sm:max-w-md">
                <SheetHeader>
                  <SheetTitle>{t ? t("blog.filter_by_tag") : "Filter by Tag"}</SheetTitle>
                </SheetHeader>
                <div className="py-4 flex-1 overflow-auto">
                  <div className="space-y-4">
                    {allTags.map((tag) => (
                      <div key={tag} className="flex items-center space-x-2">
                        <Checkbox
                          id={`tag-${tag}`}
                          checked={selectedTags.includes(tag)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setSelectedTags([...selectedTags, tag])
                            } else {
                              setSelectedTags(selectedTags.filter((t) => t !== tag))
                            }
                          }}
                        />
                        <Label htmlFor={`tag-${tag}`} className="capitalize">
                          {tag}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="pt-4 border-t flex justify-between w-full">
                  <Button variant="outline" onClick={resetFilters}>
                    {t ? t("common.reset") : "Reset"}
                  </Button>
                  <Button className="bg-green-600 hover:bg-green-700" onClick={applyFilters}>
                    {t ? t("common.apply") : "Apply"}
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
          ) : (
            // Desktop dropdown - keep as is
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="w-full">
                  <Filter className="mr-2 h-4 w-4" />
                  {t ? t("blog.filter_by_tag") : "Filter by Tag"}
                  <ChevronDown className="ml-2 h-4 w-4" />
                  {selectedTags.length > 0 && (
                    <Badge variant="secondary" className="ml-2">
                      {selectedTags.length}
                    </Badge>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                {allTags.map((tag) => (
                  <DropdownMenuItem
                    key={tag}
                    className="flex items-center gap-2 cursor-pointer"
                    onClick={() => handleTagSelect(tag)}
                  >
                    <input
                      type="checkbox"
                      checked={selectedTags.includes(tag)}
                      onChange={() => {}}
                      className="h-4 w-4"
                    />
                    <span className="capitalize">{tag}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>

      {showMyFridge && myIngredients.length > 0 && (
        <div className="mb-6 p-4 bg-green-50 rounded-lg">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-medium">Recipes using these ingredients</h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setShowMyFridge(false)
              }}
            >
              <X className="h-4 w-4 mr-1" />
              {t ? t("common.clear") : "Clear"}
            </Button>
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            {myIngredients.map((ingredient) => (
              <Badge key={ingredient}>{ingredient}</Badge>
            ))}
          </div>
        </div>
      )}

      <Tabs defaultValue="all" className="mb-8">
        <div className="relative overflow-hidden">
          <TabsList
            className="flex overflow-x-auto scrollbar-hide py-2 whitespace-nowrap"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            <TabsTrigger value="all">{t ? t("blog.all_recipes") : "All Recipes"}</TabsTrigger>
            <TabsTrigger value="featured">{t ? t("blog.featured") : "Featured"}</TabsTrigger>
            <TabsTrigger value="promoted">{t ? t("blog.promoted") : "Promoted"}</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="all" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRecipes.length > 0 ? (
              filteredRecipes.map((recipe) => <RecipeCard key={recipe.id} recipe={recipe} />)
            ) : (
              <div className="col-span-3 text-center py-12">
                <h3 className="text-xl font-medium mb-2">{t ? t("search.no_results") : "No recipes found"}</h3>
                <p className="text-muted-foreground">
                  {t
                    ? t("blog.try_adjusting_filters")
                    : "Try adjusting your search or filters to find what you're looking for."}
                </p>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="featured" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRecipes.filter((recipe) => recipe.featured).length > 0 ? (
              filteredRecipes
                .filter((recipe) => recipe.featured)
                .map((recipe) => <RecipeCard key={recipe.id} recipe={recipe} />)
            ) : (
              <div className="col-span-3 text-center py-12">
                <h3 className="text-xl font-medium mb-2">
                  {t ? t("blog.no_featured_recipes") : "No featured recipes found"}
                </h3>
                <p className="text-muted-foreground">
                  {t
                    ? t("blog.try_adjusting_filters")
                    : "Try adjusting your search or filters to find what you're looking for."}
                </p>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="promoted" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRecipes.filter((recipe) => recipe.promoted).length > 0 ? (
              filteredRecipes
                .filter((recipe) => recipe.promoted)
                .map((recipe) => <RecipeCard key={recipe.id} recipe={recipe} />)
            ) : (
              <div className="col-span-3 text-center py-12">
                <h3 className="text-xl font-medium mb-2">
                  {t ? t("blog.no_promoted_recipes") : "No promoted recipes found"}
                </h3>
                <p className="text-muted-foreground">
                  {t
                    ? t("blog.try_adjusting_filters")
                    : "Try adjusting your search or filters to find what you're looking for."}
                </p>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

interface RecipeCardProps {
  recipe: any
}

function RecipeCard({ recipe }: RecipeCardProps) {
  const { t } = useTranslation()

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-0">
        <div className="relative h-48 w-full">
          <Image src={recipe.image || "/placeholder.svg"} alt={recipe.title} fill className="object-cover" />
          {recipe.featured && (
            <Badge className="absolute top-2 left-2 bg-green-600">{t ? t("blog.featured") : "Featured"}</Badge>
          )}
          {recipe.promoted && (
            <Badge className="absolute top-2 right-2 bg-blue-600">{t ? t("blog.promoted") : "Promoted"}</Badge>
          )}
        </div>
        <div className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="relative h-6 w-6 rounded-full overflow-hidden">
              <Image
                src={recipe.author.image || "/placeholder.svg"}
                alt={recipe.author.name}
                fill
                className="object-cover"
              />
            </div>
            <span className="text-sm text-muted-foreground flex items-center">
              {recipe.author.name}
              {recipe.author.verified && (
                <Badge variant="outline" className="ml-1 h-4 px-1 text-xs bg-blue-50 text-blue-600 border-blue-200">
                  ✓
                </Badge>
              )}
            </span>
            <span className="text-xs text-muted-foreground ml-auto">{recipe.date}</span>
          </div>

          <h3 className="font-medium text-lg mb-1">{recipe.title}</h3>
          <div className="flex items-center text-sm text-muted-foreground mb-2">
            <Clock className="h-4 w-4 mr-1" />
            <span>{recipe.prepTime} mins</span>
          </div>
          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{recipe.description}</p>

          <div className="flex flex-wrap gap-1 mb-4">
            {recipe.tags.map((tag: string) => (
              <Badge key={tag} variant="outline" className="text-xs capitalize">
                {tag}
              </Badge>
            ))}
          </div>

          <Link href={`/blog/recipes/${recipe.id}`}>
            <Button className="w-full bg-green-600 hover:bg-green-700">{t ? t("common.view") : "View Recipe"}</Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}
