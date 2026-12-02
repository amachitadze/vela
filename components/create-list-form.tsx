"use client"

import { useState, useRef, useEffect } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { Search, Plus, Minus, X, ShoppingCart, Tag, Clock, ChevronRight, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useAppStore, type ShoppingListItem } from "@/lib/store"
import { getProductById, type CatalogProduct } from "@/lib/catalog"
import { useCatalog } from "@/components/catalog-provider"
import { useToast } from "@/components/ui/use-toast"
import { motion, AnimatePresence } from "framer-motion"

// General grocery items with categories
// Generic list items that have a matching product in the demo catalog (lib/catalog.ts)
const GENERIC_TO_CATALOG: Record<string, string> = {
  "1": "6", // Bread -> Fresh Baguette
  "2": "5", // Milk -> Organic Milk (1L)
  "3": "10", // Eggs -> Free-Range Eggs (12)
  "6": "4", // Cheese -> Spanish Manchego Cheese
  "7": "12", // Chicken -> Chicken Breast Fillets
  "9": "8", // Fish -> Fresh Salmon Fillets
  "13": "7", // Tomatoes -> Vine Tomatoes
  "24": "1", // Oil -> Olive Oil Extra Virgin
}

// Keywords (English + Spanish) used to find a real product for each generic item
const GENERIC_KEYWORDS: Record<string, string[]> = {
  "1": ["bread", "pan "], "2": ["milk", "leche"], "3": ["egg", "huevo"], "4": ["butter", "mantequilla"],
  "5": ["yogurt", "yogur"], "6": ["cheese", "queso"], "7": ["chicken", "pollo"], "8": ["beef", "ternera", "vacuno"],
  "9": ["fish", "salmon", "salmón", "tuna", "atún", "merluza"], "10": ["apple", "manzana"],
  "11": ["banana", "plátano"], "12": ["potato", "patata"], "13": ["tomato", "tomate"], "14": ["onion", "cebolla"],
  "15": ["rice", "arroz"], "16": ["pasta", "spaghetti", "macarr"], "17": ["cereal"], "18": ["coffee", "café"],
  "19": ["tea", "té "], "20": ["sugar", "azúcar"], "21": ["flour", "harina"], "22": ["salt", "sal "],
  "23": ["pepper", "pimienta"], "24": ["olive oil", "aceite"], "25": ["vinegar", "vinagre"],
}

/** Best real product for a generic item: name matches a keyword, most store prices wins. */
function matchGeneric(genericId: string, products: CatalogProduct[]): CatalogProduct | undefined {
  const words = GENERIC_KEYWORDS[genericId] ?? []
  const hits = products.filter((p) => {
    const name = " " + p.name.toLowerCase() + " "
    return words.some((w) => name.includes(w))
  })
  return hits.sort((a, b) => b.prices.length - a.prices.length)[0]
}

const generalItems = [
  { id: "1", name: "Bread", category: "Bakery", icon: "🍞" },
  { id: "2", name: "Milk", category: "Dairy", icon: "🥛" },
  { id: "3", name: "Eggs", category: "Dairy", icon: "🥚" },
  { id: "4", name: "Butter", category: "Dairy", icon: "🧈" },
  { id: "5", name: "Yogurt", category: "Dairy", icon: "🥣" },
  { id: "6", name: "Cheese", category: "Dairy", icon: "🧀" },
  { id: "7", name: "Chicken", category: "Meat", icon: "🍗" },
  { id: "8", name: "Beef", category: "Meat", icon: "🥩" },
  { id: "9", name: "Fish", category: "Seafood", icon: "🐟" },
  { id: "10", name: "Apples", category: "Produce", icon: "🍎" },
  { id: "11", name: "Bananas", category: "Produce", icon: "🍌" },
  { id: "12", name: "Potatoes", category: "Produce", icon: "🥔" },
  { id: "13", name: "Tomatoes", category: "Produce", icon: "🍅" },
  { id: "14", name: "Onions", category: "Produce", icon: "🧅" },
  { id: "15", name: "Rice", category: "Grains", icon: "🍚" },
  { id: "16", name: "Pasta", category: "Grains", icon: "🍝" },
  { id: "17", name: "Cereal", category: "Breakfast", icon: "🥣" },
  { id: "18", name: "Coffee", category: "Beverages", icon: "☕" },
  { id: "19", name: "Tea", category: "Beverages", icon: "🍵" },
  { id: "20", name: "Sugar", category: "Baking", icon: "🧂" },
  { id: "21", name: "Flour", category: "Baking", icon: "🌾" },
  { id: "22", name: "Salt", category: "Spices", icon: "🧂" },
  { id: "23", name: "Pepper", category: "Spices", icon: "🌶️" },
  { id: "24", name: "Oil", category: "Cooking", icon: "🫒" },
  { id: "25", name: "Vinegar", category: "Cooking", icon: "🧪" },
]

// Mock weekly offers - using the same format as daily deals
const weeklyOffers = [
  {
    id: "offer1",
    title: "Organic Olive Oil",
    name: "Oil",
    image: "/placeholder.svg?height=200&width=200",
    originalPrice: 8.99,
    discountPrice: 6.49,
    discount: 28,
    store: "Mercadona",
    category: "Cooking",
    expiresIn: "2 days",
  },
  {
    id: "offer2",
    title: "Fresh Milk (1L)",
    name: "Milk",
    image: "/placeholder.svg?height=200&width=200",
    originalPrice: 1.99,
    discountPrice: 1.49,
    discount: 25,
    store: "Lidl",
    category: "Dairy",
    expiresIn: "1 day",
  },
  {
    id: "offer3",
    title: "Whole Grain Bread",
    name: "Bread",
    image: "/placeholder.svg?height=200&width=200",
    originalPrice: 2.49,
    discountPrice: 1.99,
    discount: 20,
    store: "Carrefour",
    category: "Bakery",
    expiresIn: "3 days",
  },
  {
    id: "offer4",
    title: "Free Range Eggs (12)",
    name: "Eggs",
    image: "/placeholder.svg?height=200&width=200",
    originalPrice: 3.99,
    discountPrice: 2.99,
    discount: 25,
    store: "Dia",
    category: "Dairy",
    expiresIn: "2 days",
  },
]

// Mock day's dish from blog
const daysDish = {
  id: "recipe1",
  slug: "mediterranean-pasta-fresh-herbs",
  title: "Mediterranean Pasta with Fresh Herbs",
  image: "/placeholder.svg?height=300&width=500",
  prepTime: 25,
  description: "A simple and delicious pasta dish with olive oil, garlic, and fresh herbs.",
  tags: ["pasta", "mediterranean", "quick", "vegetarian"],
}

// Get category color based on category name
const getCategoryColor = (category: string) => {
  const colorMap: Record<string, string> = {
    Bakery: "bg-amber-100 text-amber-800",
    Dairy: "bg-blue-100 text-blue-800",
    Meat: "bg-red-100 text-red-800",
    Seafood: "bg-cyan-100 text-cyan-800",
    Produce: "bg-green-100 text-green-800",
    Grains: "bg-yellow-100 text-yellow-800",
    Breakfast: "bg-orange-100 text-orange-800",
    Beverages: "bg-purple-100 text-purple-800",
    Baking: "bg-pink-100 text-pink-800",
    Spices: "bg-rose-100 text-rose-800",
    Cooking: "bg-emerald-100 text-emerald-800",
  }

  return colorMap[category] || "bg-gray-100 text-gray-800"
}

export default function CreateListForm() {
  const [searchQuery, setSearchQuery] = useState("")
  const [suggestions, setSuggestions] = useState<typeof generalItems>([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [listItems, setListItems] = useState<(ShoppingListItem & { category: string; icon: string })[]>([])
  const [addedOffers, setAddedOffers] = useState<string[]>([])
  const suggestionsRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()
  const { toast } = useToast()
  const { addToShoppingList } = useAppStore()
  const { products: catalogProducts, source: catalogSource } = useCatalog()

  // Handle search input change
  useEffect(() => {
    if (searchQuery.trim().length > 0) {
      // Filter general items based on search query
      const filtered = generalItems.filter((item) => item.name.toLowerCase().includes(searchQuery.toLowerCase()))
      setSuggestions(filtered)
      setShowSuggestions(true)
    } else {
      setSuggestions([])
      setShowSuggestions(false)
    }
  }, [searchQuery])

  // Handle click outside suggestions
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target as Node)) {
        setShowSuggestions(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [])

  // Add item to list
  const addItemToList = (item: (typeof generalItems)[0]) => {
    const existingItem = listItems.find((listItem) => listItem.productId === item.id)

    if (existingItem) {
      // Update quantity if item already exists in list
      setListItems(
        listItems.map((listItem) =>
          listItem.productId === item.id ? { ...listItem, quantity: listItem.quantity + 1 } : listItem,
        ),
      )
    } else {
      // Add new item to list
      const newItem: ShoppingListItem & { category: string; icon: string } = {
        id: `${item.id}-${Date.now()}`,
        productId: item.id,
        name: item.name,
        image: "/placeholder.svg?height=80&width=80", // Default placeholder
        quantity: 1,
        selectedStore: "", // Will be determined later
        prices: [], // Will be populated later
        category: item.category,
        icon: item.icon,
      }

      setListItems([...listItems, newItem])
    }

    // Clear search after adding
    setSearchQuery("")
    setShowSuggestions(false)

    // Focus back on input for quick consecutive additions
    if (inputRef.current) {
      inputRef.current.focus()
    }
  }

  // Add offer to list
  const addOfferToList = (offer: (typeof weeklyOffers)[0]) => {
    // Find the corresponding general item
    const generalItem = generalItems.find((item) => item.name.toLowerCase() === offer.name.toLowerCase())

    if (generalItem) {
      addItemToList(generalItem)

      // Mark this offer as added
      setAddedOffers([...addedOffers, offer.id])

      // Show toast notification
      toast({
        title: "Added to List",
        description: `${offer.name} has been added to your list.`,
      })
    }
  }

  // Update item quantity
  const updateQuantity = (itemId: string, newQuantity: number) => {
    if (newQuantity < 1) return

    setListItems(listItems.map((item) => (item.id === itemId ? { ...item, quantity: newQuantity } : item)))
  }

  // Remove item from list
  const removeItem = (itemId: string) => {
    setListItems(listItems.filter((item) => item.id !== itemId))
  }

  // Continue to shopping list
  const continueToList = () => {
    if (listItems.length === 0) {
      toast({
        title: "Empty List",
        description: "Please add at least one item to your list.",
        variant: "destructive",
      })
      return
    }

    // Add to the current list (existing items are kept; duplicates add up)
    listItems.forEach((item) => {
      const generalItem = generalItems.find((gi) => gi.id === item.productId)
      if (!generalItem) return

      // Use a real catalog product with store prices when we have one
      const catalogProduct =
        catalogSource === "database"
          ? matchGeneric(generalItem.id, catalogProducts)
          : getProductById(GENERIC_TO_CATALOG[generalItem.id])
      if (catalogProduct) {
        addToShoppingList(catalogProduct, item.quantity)
        return
      }

      // Otherwise keep it on the list without a price (never counted as €0).
      // Prefixed id so it can't collide with catalog product ids.
      addToShoppingList(
        {
          id: "generic-" + generalItem.id,
          name: generalItem.name,
          image: "/placeholder.svg?height=80&width=80",
          category: generalItem.category,
          prices: [],
        },
        item.quantity,
      )
    })

    toast({
      title: "List Created",
      description: `${listItems.length} items added to your shopping list.`,
    })

    // Navigate to shopping list page
    router.push("/list")
  }

  // Get relevant offers based on list items
  const getRelevantOffers = () => {
    if (listItems.length === 0) {
      // Return all weekly offers if list is empty
      return weeklyOffers
    }

    // Get categories from list items
    const categories = listItems.map((item) => item.category).filter(Boolean)

    // Return offers that match the categories in the list
    return weeklyOffers.filter((offer) => categories.includes(offer.category))
  }

  // Check if an offer is already added to the list
  const isOfferAdded = (offerId: string) => {
    return addedOffers.includes(offerId)
  }

  return (
    <div className="space-y-6 pb-20">
      {/* Search bar with autocomplete */}
      <div className="relative">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            ref={inputRef}
            type="search"
            placeholder="Search for items to add..."
            className="pl-10 h-12 w-full text-base"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => {
              if (searchQuery.trim().length > 0) {
                setShowSuggestions(true)
              }
            }}
          />
        </div>

        {/* Simple text suggestions */}
        {showSuggestions && suggestions.length > 0 && (
          <div
            ref={suggestionsRef}
            className="absolute z-10 mt-1 w-full bg-background border rounded-md shadow-lg max-h-60 overflow-auto"
          >
            {suggestions.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-3 hover:bg-muted cursor-pointer"
                onClick={() => addItemToList(item)}
              >
                <div className="flex items-center gap-2">
                  <span className="text-xl" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span className="font-medium">{item.name}</span>
                </div>
                <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
                  <Plus className="h-4 w-4" />
                  <span className="sr-only">Add</span>
                </Button>
              </div>
            ))}
          </div>
        )}

        {showSuggestions && suggestions.length === 0 && searchQuery.trim().length > 0 && (
          <div className="absolute z-10 mt-1 w-full bg-background border rounded-md shadow-lg p-4 text-center">
            <p className="text-muted-foreground">No products found. Try a different search term.</p>
          </div>
        )}
      </div>

      {/* List of added items - To-do list format with category icons */}
      <div className="space-y-4">
        {listItems.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center p-6">
              <ShoppingCart className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium">Your list is empty</h3>
              <p className="text-muted-foreground text-center mt-1">
                Start building your shopping list by adding the items you need.
              </p>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Your List</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <ul className="divide-y">
                {listItems.map((item) => (
                  <li key={item.id} className="flex items-center justify-between p-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex items-center justify-center w-8 h-8 rounded-full ${getCategoryColor(item.category)}`}
                      >
                        <span className="text-lg" aria-hidden="true">
                          {item.icon}
                        </span>
                      </div>
                      <span className="font-medium">{item.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                      >
                        <Minus className="h-4 w-4" />
                        <span className="sr-only">Decrease</span>
                      </Button>
                      <span className="w-8 text-center font-medium">{item.quantity}</span>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      >
                        <Plus className="h-4 w-4" />
                        <span className="sr-only">Increase</span>
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive ml-2"
                        onClick={() => removeItem(item.id)}
                      >
                        <X className="h-4 w-4" />
                        <span className="sr-only">Remove</span>
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Promotional Offers Section - Using Daily Deals design with interactive cards */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <Tag className="h-5 w-5 text-green-600" />
          {listItems.length === 0 ? "Top Weekly Deals" : "Top Deals for Your List"}
        </h2>

        <div className="grid grid-cols-2 gap-4">
          {getRelevantOffers().map((offer) => (
            <Card key={offer.id} className="overflow-hidden h-full hover:shadow-md transition-shadow">
              <div className="relative">
                <Badge className="absolute top-2 right-2 bg-green-600 hover:bg-green-700">{offer.discount}% OFF</Badge>
                <Image
                  src={offer.image || "/placeholder.svg"}
                  alt={offer.title}
                  width={200}
                  height={200}
                  className="w-full h-32 object-cover"
                />
              </div>
              <CardContent className="p-3">
                <h3 className="font-medium text-sm line-clamp-2 mb-1">{offer.title}</h3>
                <p className="text-xs text-muted-foreground mb-1">
                  Category: <span className="font-medium">{offer.name}</span>
                </p>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground line-through text-xs">€{offer.originalPrice.toFixed(2)}</p>
                    <p className="text-green-600 font-bold text-sm">€{offer.discountPrice.toFixed(2)}</p>
                  </div>
                </div>
                <p className="text-xs mt-1 mb-2">
                  Available at <span className="font-bold text-green-600">{offer.store}</span>
                </p>
                <Button
                  size="sm"
                  variant={isOfferAdded(offer.id) ? "outline" : "default"}
                  className={`w-full ${isOfferAdded(offer.id) ? "bg-green-50 text-green-600 border-green-200" : "bg-green-600 hover:bg-green-700"}`}
                  onClick={() => addOfferToList(offer)}
                  disabled={isOfferAdded(offer.id)}
                >
                  {isOfferAdded(offer.id) ? (
                    <span className="flex items-center gap-1">
                      <Check className="h-4 w-4" />
                      Added to List
                    </span>
                  ) : (
                    "Add to My List"
                  )}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Day's Dish from Blog - Single featured post */}
      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-4">Today's Recipe Highlight</h2>
        <Card className="overflow-hidden w-full">
          <div className="relative h-48 w-full">
            <Image src={daysDish.image || "/placeholder.svg"} alt={daysDish.title} fill className="object-cover" />
          </div>
          <CardContent className="p-4">
            <h3 className="font-medium text-lg mb-1">{daysDish.title}</h3>
            <div className="flex items-center text-sm text-muted-foreground mb-2">
              <Clock className="h-4 w-4 mr-1" />
              <span>{daysDish.prepTime} mins</span>
            </div>
            <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{daysDish.description}</p>

            <div className="flex flex-wrap gap-1 mb-4">
              {daysDish.tags.map((tag) => (
                <Badge key={tag} variant="outline" className="text-xs capitalize">
                  {tag}
                </Badge>
              ))}
            </div>

            <Link href={`/blog/recipes/${daysDish.slug}`}>
              <Button className="w-full bg-green-600 hover:bg-green-700 flex justify-between items-center">
                <span>See Recipe</span>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Conditional Continue button with animation */}
      <AnimatePresence>
        {listItems.length > 0 && (
          <motion.div
            className="fixed bottom-4 left-0 right-0 flex justify-center px-4 z-10"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.3 }}
          >
            <Button
              className="bg-green-600 hover:bg-green-700 w-full max-w-xs h-12 text-base shadow-lg"
              size="lg"
              onClick={continueToList}
            >
              Continue to Shopping List
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
