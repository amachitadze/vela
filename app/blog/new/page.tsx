"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { ArrowLeft, Upload, Save, Plus, X, Clock, ChevronLeft, ChevronRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/components/ui/use-toast"
import ProtectedRoute from "@/components/protected-route"
import { PERMISSIONS } from "@/lib/auth-store"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Switch } from "@/components/ui/switch"

export default function NewRecipePage() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [recipeData, setRecipeData] = useState({
    title: "",
    description: "",
    prepTime: 30,
    image: "/placeholder.svg?height=400&width=600",
    tags: [] as string[],
    ingredients: [] as string[],
    steps: [] as string[],
    featured: false,
    promoted: false,
  })
  const [newTag, setNewTag] = useState("")
  const [newIngredient, setNewIngredient] = useState("")
  const [newStep, setNewStep] = useState("")
  const [isMobile, setIsMobile] = useState(false)
  const tabsRef = useRef<HTMLDivElement>(null)

  const router = useRouter()
  const { toast } = useToast()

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

  // Scroll tabs horizontally on mobile
  const scrollTabs = (direction: "left" | "right") => {
    if (tabsRef.current) {
      const scrollAmount = 150
      const currentScroll = tabsRef.current.scrollLeft

      tabsRef.current.scrollTo({
        left: direction === "left" ? currentScroll - scrollAmount : currentScroll + scrollAmount,
        behavior: "smooth",
      })
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setRecipeData((prev) => ({ ...prev, [name]: value }))
  }

  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setRecipeData((prev) => ({ ...prev, [name]: Number.parseInt(value) || 0 }))
  }

  const handleSwitchChange = (name: string, checked: boolean) => {
    setRecipeData((prev) => ({ ...prev, [name]: checked }))
  }

  const handleAddTag = () => {
    if (newTag && !recipeData.tags.includes(newTag)) {
      setRecipeData((prev) => ({
        ...prev,
        tags: [...prev.tags, newTag],
      }))
      setNewTag("")
    }
  }

  const handleRemoveTag = (tag: string) => {
    setRecipeData((prev) => ({
      ...prev,
      tags: prev.tags.filter((t) => t !== tag),
    }))
  }

  const handleAddIngredient = () => {
    if (newIngredient && !recipeData.ingredients.includes(newIngredient)) {
      setRecipeData((prev) => ({
        ...prev,
        ingredients: [...prev.ingredients, newIngredient],
      }))
      setNewIngredient("")
    }
  }

  const handleRemoveIngredient = (ingredient: string) => {
    setRecipeData((prev) => ({
      ...prev,
      ingredients: prev.ingredients.filter((i) => i !== ingredient),
    }))
  }

  const handleAddStep = () => {
    if (newStep) {
      setRecipeData((prev) => ({
        ...prev,
        steps: [...prev.steps, newStep],
      }))
      setNewStep("")
    }
  }

  const handleRemoveStep = (index: number) => {
    setRecipeData((prev) => ({
      ...prev,
      steps: prev.steps.filter((_, i) => i !== index),
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      // In a real app, this would be an API call to create the recipe
      await new Promise((resolve) => setTimeout(resolve, 1500))

      toast({
        title: "Recipe published successfully",
        description: `"${recipeData.title}" has been added to the blog.`,
      })

      // Redirect to the blog page
      router.push("/blog")
    } catch (error) {
      toast({
        title: "Error publishing recipe",
        description: "There was an error publishing the recipe. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <ProtectedRoute requiredPermission={PERMISSIONS.ADD_RECIPE}>
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center mb-6">
          <Button variant="ghost" onClick={() => router.back()} className="mr-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Create New Recipe</h1>
            <p className="text-muted-foreground">Share your culinary creation with the Wisely community</p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <Tabs defaultValue="basic" className="mb-6">
            {isMobile ? (
              <div className="relative">
                <div
                  ref={tabsRef}
                  className="flex overflow-x-auto scrollbar-hide py-2 mb-2"
                  style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
                >
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute left-0 top-1/2 transform -translate-y-1/2 z-10 bg-white/80"
                    onClick={() => scrollTabs("left")}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>

                  <TabsList className="flex space-x-2 px-8 w-full overflow-x-auto scrollbar-hide whitespace-nowrap">
                    <TabsTrigger value="basic">Basic Info</TabsTrigger>
                    <TabsTrigger value="ingredients">Ingredients</TabsTrigger>
                    <TabsTrigger value="steps">Preparation Steps</TabsTrigger>
                    <TabsTrigger value="nutrition">Nutrition</TabsTrigger>
                    <TabsTrigger value="settings">Settings</TabsTrigger>
                  </TabsList>

                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute right-0 top-1/2 transform -translate-y-1/2 z-10 bg-white/80"
                    onClick={() => scrollTabs("right")}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ) : (
              <TabsList className="mb-4">
                <TabsTrigger value="basic">Basic Info</TabsTrigger>
                <TabsTrigger value="ingredients">Ingredients</TabsTrigger>
                <TabsTrigger value="steps">Preparation Steps</TabsTrigger>
                <TabsTrigger value="nutrition">Nutrition</TabsTrigger>
                <TabsTrigger value="settings">Settings</TabsTrigger>
              </TabsList>
            )}

            <TabsContent value="basic">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                  <Card>
                    <CardHeader>
                      <CardTitle>Recipe Details</CardTitle>
                      <CardDescription>Enter the basic information about your recipe</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="title">Recipe Title *</Label>
                          <Input
                            id="title"
                            name="title"
                            value={recipeData.title}
                            onChange={handleChange}
                            placeholder="Enter recipe title"
                            required
                          />
                        </div>

                        <div>
                          <Label htmlFor="description">Description *</Label>
                          <Textarea
                            id="description"
                            name="description"
                            value={recipeData.description}
                            onChange={handleChange}
                            placeholder="Describe your recipe"
                            rows={4}
                            required
                          />
                        </div>

                        <div>
                          <Label htmlFor="prepTime">Preparation Time (minutes) *</Label>
                          <div className="flex items-center">
                            <Input
                              id="prepTime"
                              name="prepTime"
                              type="number"
                              min="1"
                              value={recipeData.prepTime}
                              onChange={handleNumberChange}
                              className="max-w-[120px]"
                              required
                            />
                            <Clock className="ml-2 h-4 w-4 text-muted-foreground" />
                          </div>
                        </div>

                        <div>
                          <Label htmlFor="tags">Tags</Label>
                          <div className="flex gap-2 mb-2">
                            <Input
                              id="tags"
                              value={newTag}
                              onChange={(e) => setNewTag(e.target.value)}
                              placeholder="Add a tag"
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault()
                                  handleAddTag()
                                }
                              }}
                            />
                            <Button type="button" onClick={handleAddTag}>
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                          <div className="flex flex-wrap gap-2 mt-2">
                            {recipeData.tags.map((tag) => (
                              <Badge key={tag} variant="secondary" className="flex items-center gap-1">
                                {tag}
                                <X className="h-3 w-3 cursor-pointer" onClick={() => handleRemoveTag(tag)} />
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <div className="lg:col-span-1">
                  <Card>
                    <CardHeader>
                      <CardTitle>Recipe Image</CardTitle>
                      <CardDescription>Upload a photo of your dish</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-col items-center gap-4">
                        <div className="relative h-48 w-full rounded-lg overflow-hidden border">
                          <Image
                            src={recipeData.image || "/placeholder.svg"}
                            alt="Recipe preview"
                            fill
                            className="object-cover"
                          />
                        </div>
                        <Button variant="outline" className="w-full">
                          <Upload className="mr-2 h-4 w-4" />
                          Upload Image
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="ingredients">
              <Card>
                <CardHeader>
                  <CardTitle>Ingredients</CardTitle>
                  <CardDescription>List all ingredients needed for your recipe</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex gap-2">
                      <Input
                        value={newIngredient}
                        onChange={(e) => setNewIngredient(e.target.value)}
                        placeholder="Add an ingredient (e.g. 2 cups flour)"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault()
                            handleAddIngredient()
                          }
                        }}
                      />
                      <Button type="button" onClick={handleAddIngredient}>
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>

                    <div className="mt-4">
                      {recipeData.ingredients.length > 0 ? (
                        <ul className="space-y-2">
                          {recipeData.ingredients.map((ingredient, index) => (
                            <li key={index} className="flex items-center justify-between p-2 border rounded-md">
                              <span>{ingredient}</span>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => handleRemoveIngredient(ingredient)}
                              >
                                <X className="h-4 w-4 text-muted-foreground" />
                              </Button>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <div className="text-center py-8 text-muted-foreground">
                          No ingredients added yet. Add some ingredients to your recipe.
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="steps">
              <Card>
                <CardHeader>
                  <CardTitle>Preparation Steps</CardTitle>
                  <CardDescription>Explain how to prepare your recipe step by step</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex gap-2">
                      <Textarea
                        value={newStep}
                        onChange={(e) => setNewStep(e.target.value)}
                        placeholder="Describe a preparation step"
                        rows={2}
                      />
                      <Button type="button" onClick={handleAddStep} className="h-auto">
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>

                    <div className="mt-4">
                      {recipeData.steps.length > 0 ? (
                        <ol className="space-y-4">
                          {recipeData.steps.map((step, index) => (
                            <li key={index} className="flex items-start gap-4 p-3 border rounded-md">
                              <span className="flex items-center justify-center bg-green-100 text-green-800 font-medium h-6 w-6 rounded-full flex-shrink-0">
                                {index + 1}
                              </span>
                              <div className="flex-1">
                                <p>{step}</p>
                              </div>
                              <Button type="button" variant="ghost" size="sm" onClick={() => handleRemoveStep(index)}>
                                <X className="h-4 w-4 text-muted-foreground" />
                              </Button>
                            </li>
                          ))}
                        </ol>
                      ) : (
                        <div className="text-center py-8 text-muted-foreground">
                          No steps added yet. Add some preparation steps to your recipe.
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="nutrition">
              <Card>
                <CardHeader>
                  <CardTitle>Nutritional Information</CardTitle>
                  <CardDescription>Add nutritional details for your recipe</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="calories">Calories (kcal)</Label>
                      <Input id="calories" type="number" placeholder="e.g. 350" className="mt-1" />
                    </div>
                    <div>
                      <Label htmlFor="servings">Servings</Label>
                      <Input id="servings" type="number" placeholder="e.g. 4" className="mt-1" />
                    </div>
                    <div>
                      <Label htmlFor="protein">Protein (g)</Label>
                      <Input id="protein" type="number" placeholder="e.g. 25" className="mt-1" />
                    </div>
                    <div>
                      <Label htmlFor="carbs">Carbohydrates (g)</Label>
                      <Input id="carbs" type="number" placeholder="e.g. 30" className="mt-1" />
                    </div>
                    <div>
                      <Label htmlFor="fat">Fat (g)</Label>
                      <Input id="fat" type="number" placeholder="e.g. 12" className="mt-1" />
                    </div>
                    <div>
                      <Label htmlFor="fiber">Fiber (g)</Label>
                      <Input id="fiber" type="number" placeholder="e.g. 5" className="mt-1" />
                    </div>
                    <div>
                      <Label htmlFor="sugar">Sugar (g)</Label>
                      <Input id="sugar" type="number" placeholder="e.g. 8" className="mt-1" />
                    </div>
                    <div>
                      <Label htmlFor="sodium">Sodium (mg)</Label>
                      <Input id="sodium" type="number" placeholder="e.g. 400" className="mt-1" />
                    </div>
                  </div>
                  <div className="mt-6">
                    <Label htmlFor="nutritionNotes">Additional Nutrition Notes</Label>
                    <Textarea
                      id="nutritionNotes"
                      placeholder="Add any additional nutritional information or dietary notes..."
                      className="mt-1"
                      rows={3}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="settings">
              <Card>
                <CardHeader>
                  <CardTitle>Recipe Settings</CardTitle>
                  <CardDescription>Configure additional settings for your recipe</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-medium">Feature this Recipe</h3>
                        <p className="text-sm text-muted-foreground">
                          Featured recipes appear on the homepage and at the top of the blog
                        </p>
                      </div>
                      <Switch
                        checked={recipeData.featured}
                        onCheckedChange={(checked) => handleSwitchChange("featured", checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-medium">Promote this Recipe</h3>
                        <p className="text-sm text-muted-foreground">
                          Promoted recipes are highlighted in search results and category pages
                        </p>
                      </div>
                      <Switch
                        checked={recipeData.promoted}
                        onCheckedChange={(checked) => handleSwitchChange("promoted", checked)}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          <div className="mt-6 flex justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              className="mr-2"
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" className="bg-green-600 hover:bg-green-700" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <span className="animate-spin mr-2">⏳</span>
                  Publishing...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Publish Recipe
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </ProtectedRoute>
  )
}
