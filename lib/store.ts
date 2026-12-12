import { create } from "zustand"
import { persist } from "zustand/middleware"

export interface Product {
  id: string
  name: string
  image: string
  prices: {
    store: string
    price: number
    originalPrice?: number
    url?: string
  }[]
  category: string
  description?: string
  nutritionInfo?: {
    calories: number
    fat: number
    carbs: number
    protein: number
    salt: number
  }
  ingredients?: string
  allergens?: string
}

export interface Recipe {
  id: string
  title: string
  image: string
  description: string
  author: {
    name: string
    image: string
    verified?: boolean
    bio?: string
  }
  rating: number
  likes?: number
  tags: string[]
  prepTime?: number
  cookTime?: number
  totalTime?: number
  servings?: number
  difficulty?: string
  ingredients?: string[]
  instructions?: string[]
  nutritionInfo?: {
    calories: number
    fat: number
    carbs: number
    protein: number
    fiber: number
    sugar: number
  }
  tips?: string[]
  reviews?: any[]
  relatedProducts?: any[]
  date?: string
  featured?: boolean
  promoted?: boolean
}

export interface ShoppingListItem {
  id: string
  productId: string
  name: string
  image: string
  quantity: number
  selectedStore: string
  prices: {
    store: string
    price: number
    originalPrice?: number
  }[]
  purchased?: boolean
}

export interface SavedShoppingList {
  id: string
  name: string
  createdAt: string
  items: ShoppingListItem[]
  isSelfPurchase?: boolean
  /** Set when this list is shared by link; the shared copy lives on the server */
  shareToken?: string
}

export interface DeliveryDetails {
  address: string
  city: string
  postalCode: string
  instructions: string
  name: string
  phone: string
  deliveryService: string
  deliveryTime: string
}

export interface Order {
  id: string
  date: string
  items: ShoppingListItem[]
  total: number
  status: "pending" | "processing" | "delivered" | "cancelled"
  deliveryDetails?: DeliveryDetails
  isSelfPurchase?: boolean
  /** Name of the list this order came from (self-purchase orders) */
  name?: string
  completedAt?: string
  deliveryMethod?: string
}

interface AppState {
  favorites: Product[]
  savedRecipes: Recipe[]
  shoppingList: ShoppingListItem[]
  savedLists: SavedShoppingList[]
  orders: Order[]
  searchHistory: string[]
  deliveryDetails: DeliveryDetails | null

  // Product methods
  addToFavorites: (product: Product) => void
  removeFromFavorites: (productId: string) => void
  isFavorite: (productId: string) => boolean

  // Recipe methods
  addToSavedRecipes: (recipe: Recipe) => void
  removeSavedRecipe: (recipeId: string) => void
  isSavedRecipe: (recipeId: string) => boolean

  // Shopping list methods
  /** Adds at the cheapest store, or at `store` when the shopper picked one */
  addToShoppingList: (product: Product, quantity: number, store?: string) => void
  updateQuantity: (itemId: string, quantity: number) => void
  updateSelectedStore: (itemId: string, store: string) => void
  removeFromShoppingList: (itemId: string) => void
  clearShoppingList: () => void

  // Saved lists methods
  saveShoppingList: (name: string, items: ShoppingListItem[], isSelfPurchase?: boolean) => void
  updateSavedList: (listId: string, updatedList: Partial<SavedShoppingList>) => void
  deleteSavedList: (listId: string) => void
  loadSavedList: (listId: string) => void

  // Order methods
  addOrder: (order: Omit<Order, "id" | "date">) => string
  updateOrderStatus: (orderId: string, status: Order["status"]) => void

  // Search methods
  addToSearchHistory: (query: string) => void
  clearSearchHistory: () => void

  // Delivery methods
  setDeliveryDetails: (details: DeliveryDetails) => void

  // Utility methods
  getShoppingListAsText: () => string
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      favorites: [],
      savedRecipes: [],
      shoppingList: [],
      savedLists: [],
      orders: [],
      searchHistory: [],
      deliveryDetails: null,

      // Product methods
      addToFavorites: (product) => {
        const { favorites } = get()
        if (!favorites.some((p) => p.id === product.id)) {
          set({ favorites: [...favorites, product] })
        }
      },

      removeFromFavorites: (productId) => {
        const { favorites } = get()
        set({ favorites: favorites.filter((p) => p.id !== productId) })
      },

      isFavorite: (productId) => {
        const { favorites } = get()
        return favorites.some((p) => p.id === productId)
      },

      // Recipe methods
      addToSavedRecipes: (recipe) => {
        const { savedRecipes } = get()
        if (!savedRecipes.some((r) => r.id === recipe.id)) {
          set({ savedRecipes: [...savedRecipes, recipe] })
        }
      },

      removeSavedRecipe: (recipeId) => {
        const { savedRecipes } = get()
        set({ savedRecipes: savedRecipes.filter((r) => r.id !== recipeId) })
      },

      isSavedRecipe: (recipeId) => {
        const { savedRecipes } = get()
        return savedRecipes.some((r) => r.id === recipeId)
      },

      // Shopping list methods
      addToShoppingList: (product, quantity, store) => {
        const { shoppingList } = get()
        const existingItem = shoppingList.find((item) => item.productId === product.id)
        const chosenStore = store && product.prices.some((p) => p.store === store) ? store : undefined

        // Find the store with the lowest price
        // Products without price data (e.g. generic list items) have no store yet
        const lowestPriceStore =
          product.prices.length > 0
            ? product.prices.reduce((lowest, current) => (current.price < lowest.price ? current : lowest)).store
            : ""

        if (existingItem) {
          set({
            shoppingList: shoppingList.map((item) =>
              item.productId === product.id
                ? { ...item, quantity: item.quantity + quantity, selectedStore: chosenStore ?? item.selectedStore }
                : item,
            ),
          })
        } else {
          const newItem: ShoppingListItem = {
            id: `${product.id}-${Date.now()}`,
            productId: product.id,
            name: product.name,
            image: product.image,
            quantity,
            selectedStore: chosenStore ?? lowestPriceStore,
            prices: product.prices,
          }
          set({ shoppingList: [...shoppingList, newItem] })
        }
      },

      updateQuantity: (itemId, quantity) => {
        const { shoppingList } = get()
        if (quantity < 1) return

        set({
          shoppingList: shoppingList.map((item) => (item.id === itemId ? { ...item, quantity } : item)),
        })
      },

      updateSelectedStore: (itemId, store) => {
        const { shoppingList } = get()

        set({
          shoppingList: shoppingList.map((item) => (item.id === itemId ? { ...item, selectedStore: store } : item)),
        })
      },

      removeFromShoppingList: (itemId) => {
        const { shoppingList } = get()
        set({ shoppingList: shoppingList.filter((item) => item.id !== itemId) })
      },

      clearShoppingList: () => {
        set({ shoppingList: [] })
      },

      saveShoppingList: (name, items, isSelfPurchase = false) => {
        const { savedLists } = get()

        // If it's a self-purchase list, add the purchased property to each item
        const itemsWithPurchaseStatus = isSelfPurchase
          ? items.map((item) => ({ ...item, purchased: item.purchased || false }))
          : items

        const newList: SavedShoppingList = {
          id: `list-${Date.now()}`,
          name,
          createdAt: new Date().toISOString(),
          items: [...itemsWithPurchaseStatus],
          isSelfPurchase,
        }
        set({ savedLists: [...savedLists, newList] })
      },

      updateSavedList: (listId, updatedList) => {
        const { savedLists } = get()
        set({
          savedLists: savedLists.map((list) => (list.id === listId ? { ...list, ...updatedList } : list)),
        })
      },

      deleteSavedList: (listId) => {
        const { savedLists } = get()
        set({ savedLists: savedLists.filter((list) => list.id !== listId) })
      },

      loadSavedList: (listId) => {
        const { savedLists } = get()
        const listToLoad = savedLists.find((list) => list.id === listId)
        if (listToLoad) {
          set({ shoppingList: [...listToLoad.items] })
        }
      },

      addOrder: (order) => {
        const { orders } = get()
        const newOrder: Order = {
          id: `order-${Date.now()}`,
          date: new Date().toISOString(),
          ...order,
        }
        set({ orders: [...orders, newOrder] })
        return newOrder.id
      },

      updateOrderStatus: (orderId, status) => {
        const { orders } = get()
        set({
          orders: orders.map((o) =>
            o.id === orderId ? { ...o, status, completedAt: status === "delivered" ? new Date().toISOString() : o.completedAt } : o,
          ),
        })
      },

      addToSearchHistory: (query) => {
        const { searchHistory } = get()
        const trimmedQuery = query.trim()

        if (trimmedQuery && !searchHistory.includes(trimmedQuery)) {
          const newHistory = [trimmedQuery, ...searchHistory].slice(0, 10)
          set({ searchHistory: newHistory })
        }
      },

      clearSearchHistory: () => {
        set({ searchHistory: [] })
      },

      setDeliveryDetails: (details) => {
        set({ deliveryDetails: details })
      },

      getShoppingListAsText: () => {
        const { shoppingList } = get()

        if (shoppingList.length === 0) {
          return "Your shopping list is empty."
        }

        let text = "SHOPPING LIST - Compare Precios\n\n"

        // Calculate totals per store
        const storeTotals: Record<string, number> = {}

        shoppingList.forEach((item, index) => {
          // Find the price for the selected store
          const selectedPrice = item.prices.find((p) => p.store === item.selectedStore)
          const price = selectedPrice ? selectedPrice.price : 0
          const itemTotal = price * item.quantity

          // Add to store total
          if (!storeTotals[item.selectedStore]) {
            storeTotals[item.selectedStore] = 0
          }
          storeTotals[item.selectedStore] += itemTotal

          // Find the lowest price
          const lowestPrice = Math.min(...item.prices.map((p) => p.price))
          const lowestPriceStore = item.prices.find((p) => p.price === lowestPrice)?.store || ""

          text += `${index + 1}. ${item.name}\n`
          text += `   - Quantity: ${item.quantity}\n`
          text += `   - Selected: €${price.toFixed(2)} (${item.selectedStore})\n`

          if (lowestPrice < price) {
            text += `   - Best Price: €${lowestPrice.toFixed(2)} (${lowestPriceStore})\n`
          }

          text += "\n"
        })

        // Calculate total
        const total = Object.values(storeTotals).reduce((sum, storeTotal) => sum + storeTotal, 0)

        text += `TOTAL: €${total.toFixed(2)}\n`

        // List stores
        if (Object.keys(storeTotals).length > 1) {
          text += "Stores:\n"
          Object.entries(storeTotals).forEach(([store, storeTotal]) => {
            text += `- ${store}: €${storeTotal.toFixed(2)}\n`
          })
        } else {
          text += `Store: ${Object.keys(storeTotals)[0]}\n`
        }

        text += "\nGenerated with Vela - https://vela.avma.ge"

        return text
      },
    }),
    {
      name: "compare-precios-storage",
    },
  ),
)
