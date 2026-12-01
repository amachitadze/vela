"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { Minus, Plus, Trash2, CreditCard, Save, List } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { useToast } from "@/components/ui/use-toast"
import { useAppStore, type ShoppingListItem } from "@/lib/store"
import { useAnalyticsStore } from "@/lib/analytics-store"

// Update the ShoppingListItem interface to include selectedStore
const initialItems: ShoppingListItem[] = [
  {
    id: "1",
    productId: "1",
    name: "Olive Oil Extra Virgin",
    image: "/placeholder.svg?height=200&width=200",
    quantity: 1,
    selectedStore: "Mercadona", // Add this field
    prices: [
      { store: "Mercadona", price: 6.49 },
      { store: "Lidl", price: 6.99 },
      { store: "Carrefour", price: 7.25 },
    ],
  },
  {
    id: "2",
    productId: "2",
    name: "Fresh Avocados (Pack of 4)",
    image: "/placeholder.svg?height=200&width=200",
    quantity: 2,
    selectedStore: "Lidl", // Add this field
    prices: [
      { store: "Mercadona", price: 3.99 },
      { store: "Lidl", price: 3.49 },
      { store: "Carrefour", price: 4.25 },
    ],
  },
  {
    id: "3",
    productId: "3",
    name: "Serrano Ham (100g)",
    image: "/placeholder.svg?height=200&width=200",
    quantity: 1,
    selectedStore: "Carrefour", // Add this field
    prices: [
      { store: "Mercadona", price: 6.49 },
      { store: "Lidl", price: 6.99 },
      { store: "Carrefour", price: 5.99 },
    ],
  },
]

export default function ShoppingList() {
  const [items, setItems] = useState<ShoppingListItem[]>(initialItems)
  const [listName, setListName] = useState("")
  const [saveDialogOpen, setSaveDialogOpen] = useState(false)
  const [checkoutDialogOpen, setCheckoutDialogOpen] = useState(false)
  const { toast } = useToast()
  const { saveShoppingList } = useAppStore()
  const { startCheckoutSession, abandonCheckout, currentSession } = useAnalyticsStore()

  // Track page abandonment when component unmounts
  useEffect(() => {
    return () => {
      // Add defensive checks to prevent accessing undefined properties
      try {
        if (currentSession?.sessionId && !currentSession.completed && abandonCheckout) {
          abandonCheckout("page_navigation")
        }
      } catch (error) {
        // Silently handle any errors during cleanup to prevent suspension issues
        console.log("[v0] Cleanup error handled:", error)
      }
    }
  }, []) // Removed dependencies to prevent re-renders that could cause suspension

  const handleQuantityChange = (id: string, newQuantity: number) => {
    if (newQuantity < 1) return

    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, quantity: newQuantity } : item)))
  }

  const handleRemoveItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id))
  }

  // Add a function to handle store selection
  const handleStoreSelection = (id: string, store: string) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, selectedStore: store } : item)))
  }

  // Update the calculateStoreTotals function to use selectedStore
  const calculateStoreTotals = (items: any[]) => {
    const stores: Record<string, { total: number; items: number }> = {}

    items.forEach((item) => {
      // Find the price for the selected store
      const selectedPrice = item.prices.find((p: any) => p.store === item.selectedStore)
      if (selectedPrice) {
        if (!stores[item.selectedStore]) {
          stores[item.selectedStore] = { total: 0, items: 0 }
        }
        stores[item.selectedStore].total += selectedPrice.price * item.quantity
        stores[item.selectedStore].items += 1
      }
    })

    // Also calculate the "best price" scenario
    const bestPriceStore = "Best Price Combination"
    stores[bestPriceStore] = { total: 0, items: 0 }

    items.forEach((item) => {
      const lowestPrice = Math.min(...item.prices.map((p: any) => p.price))
      stores[bestPriceStore].total += lowestPrice * item.quantity
      stores[bestPriceStore].items += 1
    })

    return Object.entries(stores)
      .map(([store, data]) => ({
        store,
        total: data.total,
        items: data.items,
      }))
      .sort((a, b) => a.total - b.total)
  }

  const handleSaveList = () => {
    if (!listName.trim()) {
      toast({
        title: "Error",
        description: "Please enter a name for your shopping list",
        variant: "destructive",
      })
      return
    }

    saveShoppingList(listName, items)
    toast({
      title: "Shopping list saved",
      description: `Your shopping list "${listName}" has been saved successfully.`,
    })
    setSaveDialogOpen(false)
    setListName("")
  }

  const handleCheckoutClick = () => {
    try {
      // Start analytics tracking
      const totalValue = items.reduce((total, item) => {
        const price = item.prices.find((p) => p.store === item.selectedStore)?.price || 0
        return total + price * item.quantity
      }, 0)

      const itemCount = items.reduce((acc, item) => acc + item.quantity, 0)
      const selectedStores = [...new Set(items.map((item) => item.selectedStore))]

      if (startCheckoutSession) {
        startCheckoutSession("user_123", itemCount, totalValue, selectedStores)
      }
      setCheckoutDialogOpen(true)
    } catch (error) {
      console.log("[v0] Checkout tracking error handled:", error)
      setCheckoutDialogOpen(true)
    }
  }

  const handleCheckoutConfirm = () => {
    setCheckoutDialogOpen(false)
    // Navigate to checkout - in a real app this would use router.push()
    window.location.href = "/list/checkout"
  }

  const handleCheckoutCancel = () => {
    setCheckoutDialogOpen(false)
    try {
      if (abandonCheckout) {
        abandonCheckout("user_cancelled_confirmation")
      }
    } catch (error) {
      console.log("[v0] Abandon checkout error handled:", error)
    }
  }

  const storeTotals = calculateStoreTotals(items)
  const cheapestStore = storeTotals.length > 0 ? storeTotals[0] : null

  if (items.length === 0) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-medium mb-2">Your shopping list is empty</h2>
        <p className="text-muted-foreground mb-6">Add products to your list to compare prices across supermarkets</p>
        <Link href="/search">
          <Button className="bg-green-600 hover:bg-green-700">
            <Plus className="mr-2 h-4 w-4" />
            Browse Products
          </Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
      <div className="md:col-span-2">
        <div className="space-y-4">
          {items.map((item) => {
            // Find the lowest price
            const lowestPrice = Math.min(...item.prices.map((p) => p.price))
            const selectedPrice = item.prices.find((p) => p.store === item.selectedStore)?.price || 0
            const itemTotal = selectedPrice * item.quantity

            // Update the item rendering to include store selection dropdown
            return (
              <Card key={item.id} className="overflow-hidden">
                <CardContent className="p-0">
                  <div className="flex">
                    <div className="relative w-24 h-24 sm:w-32 sm:h-32">
                      <Image src={item.image || "/placeholder.svg"} alt={item.name} fill className="object-cover" />
                    </div>
                    <div className="flex-1 p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-medium">
                            <Link href={`/product/${item.id}`} className="hover:text-green-600">
                              {item.name}
                            </Link>
                          </h3>
                          <div className="mt-1">
                            <select
                              value={item.selectedStore}
                              onChange={(e) => handleStoreSelection(item.id, e.target.value)}
                              className="text-sm p-1 border rounded"
                            >
                              {item.prices.map((price, idx) => (
                                <option key={idx} value={price.store}>
                                  {price.store}: €{price.price.toFixed(2)}
                                  {price.price === lowestPrice ? " (Best)" : ""}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleRemoveItem(item.id)}
                          className="text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>

                      <div className="flex justify-between items-center mt-4">
                        <div className="flex items-center">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8 rounded-r-none bg-transparent"
                            onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <Input
                            type="number"
                            value={item.quantity}
                            onChange={(e) => handleQuantityChange(item.id, Number.parseInt(e.target.value) || 1)}
                            className="h-8 w-12 rounded-none text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                          />
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8 rounded-l-none bg-transparent"
                            onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>
                        <div className="text-right">
                          <div className="font-bold">€{itemTotal.toFixed(2)}</div>
                          <div className="text-xs text-muted-foreground">€{selectedPrice.toFixed(2)} each</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>

      <div>
        <Card className="sticky top-20">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4">Order Summary</h3>

            {/* Merged tabs into a single view */}
            <div className="space-y-6">
              {/* Price comparison section */}
              <div>
                <h4 className="font-medium mb-2">Price Comparison</h4>
                <div className="space-y-3">
                  {storeTotals.map((store, index) => (
                    <div key={store.store} className="flex justify-between items-center p-3 border rounded-lg">
                      <div>
                        <div className="font-medium flex items-center">
                          {store.store}
                          {index === 0 && (
                            <Badge
                              variant="outline"
                              className="ml-2 text-xs bg-green-50 text-green-600 border-green-200"
                            >
                              Best Value
                            </Badge>
                          )}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {store.items} of {items.length} items available
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`font-bold ${index === 0 ? "text-green-600" : ""}`}>
                          €{store.total.toFixed(2)}
                        </div>
                        {index > 0 && (
                          <div className="text-xs text-muted-foreground">
                            +€{(store.total - storeTotals[0].total).toFixed(2)}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Summary section */}
              <div className="space-y-2 border-t pt-4">
                <div className="flex justify-between text-sm">
                  <span>Items ({items.length}):</span>
                  <span>{items.reduce((acc, item) => acc + item.quantity, 0)} units</span>
                </div>
                <div className="flex justify-between font-medium">
                  <span>Selected Total:</span>
                  <span>
                    €
                    {items
                      .reduce((total, item) => {
                        const price = item.prices.find((p) => p.store === item.selectedStore)?.price || 0
                        return total + price * item.quantity
                      }, 0)
                      .toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Best Total:</span>
                  <span className="text-green-600">€{cheapestStore ? cheapestStore.total.toFixed(2) : "0.00"}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Potential Savings:</span>
                  <span>
                    {storeTotals.length > 1
                      ? `Up to €${(storeTotals[storeTotals.length - 1].total - storeTotals[0].total).toFixed(2)}`
                      : "N/A"}
                  </span>
                </div>
              </div>

              {/* Action buttons */}
              <div className="pt-6 pb-4 px-2 space-y-3 border-t">
                {/* Save List Button */}
                <Dialog open={saveDialogOpen} onOpenChange={setSaveDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="w-full bg-transparent">
                      <Save className="mr-2 h-4 w-4" />
                      Save List
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Save Shopping List</DialogTitle>
                      <DialogDescription>Give your shopping list a name to save it for future use.</DialogDescription>
                    </DialogHeader>
                    <div className="py-4">
                      <Label htmlFor="list-name" className="mb-2 block">
                        List Name
                      </Label>
                      <Input
                        id="list-name"
                        placeholder="e.g., Weekly Groceries, Party Supplies"
                        value={listName}
                        onChange={(e) => setListName(e.target.value)}
                      />
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setSaveDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button onClick={handleSaveList} className="bg-green-600 hover:bg-green-700">
                        Save List
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>

                {/* View Saved Lists Button */}
                <Link href="/saved-lists">
                  <Button variant="outline" className="w-full bg-transparent">
                    <List className="mr-2 h-4 w-4" />
                    View Saved Lists
                  </Button>
                </Link>

                {/* Checkout Button */}
                <Dialog open={checkoutDialogOpen} onOpenChange={setCheckoutDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="w-full bg-green-600 hover:bg-green-700" onClick={handleCheckoutClick}>
                      <CreditCard className="mr-2 h-4 w-4" />
                      Proceed to Checkout
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Confirm Checkout</DialogTitle>
                      <DialogDescription>
                        You're about to proceed to checkout with {items.length} items totaling €
                        {items
                          .reduce((total, item) => {
                            const price = item.prices.find((p) => p.store === item.selectedStore)?.price || 0
                            return total + price * item.quantity
                          }, 0)
                          .toFixed(2)}
                        . Are you ready to continue?
                      </DialogDescription>
                    </DialogHeader>
                    <div className="py-4">
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Items:</span>
                          <span>{items.reduce((acc, item) => acc + item.quantity, 0)} units</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Estimated Total:</span>
                          <span className="font-medium">
                            €
                            {items
                              .reduce((total, item) => {
                                const price = item.prices.find((p) => p.store === item.selectedStore)?.price || 0
                                return total + price * item.quantity
                              }, 0)
                              .toFixed(2)}
                          </span>
                        </div>
                        <div className="text-xs text-muted-foreground mt-2">
                          Final prices and delivery fees will be calculated at checkout.
                        </div>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={handleCheckoutCancel}>
                        Cancel
                      </Button>
                      <Button onClick={handleCheckoutConfirm} className="bg-green-600 hover:bg-green-700">
                        Continue to Checkout
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
