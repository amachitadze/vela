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
import { useAppStore } from "@/lib/store"
import { useAnalyticsStore } from "@/lib/analytics-store"
import { computeListTotals } from "@/lib/list-totals"
import { usePersistHydrated } from "@/hooks/use-persist-hydrated"
import { Skeleton } from "@/components/ui/skeleton"

export default function ShoppingList() {

  const [listName, setListName] = useState("")
  const [saveDialogOpen, setSaveDialogOpen] = useState(false)
  const [checkoutDialogOpen, setCheckoutDialogOpen] = useState(false)
  const { toast } = useToast()
  const {
    shoppingList: items,
    saveShoppingList,
    updateQuantity,
    removeFromShoppingList,
    updateSelectedStore,
  } = useAppStore()
  const hydrated = usePersistHydrated(useAppStore)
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

    updateQuantity(id, newQuantity)
  }

  const handleRemoveItem = (id: string) => {
    removeFromShoppingList(id)
  }

  // Add a function to handle store selection
  const handleStoreSelection = (id: string, store: string) => {
    updateSelectedStore(id, store)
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

  const totals = computeListTotals(items)
  const cheapestOption = Math.min(
    totals.cheapestComplete?.total ?? Number.POSITIVE_INFINITY,
    totals.split.total,
  )
  const potentialSavings = Math.max(0, totals.selectedTotal - cheapestOption)

  // Wait until the saved list is restored, so it doesn't flash as empty
  if (!hydrated) {
    return (
      <div className="space-y-4" aria-busy="true" aria-label="Loading your list">
        <Skeleton className="h-28 w-full rounded-xl" />
        <Skeleton className="h-28 w-full rounded-xl" />
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-medium mb-2">Your shopping list is empty</h2>
        <p className="text-muted-foreground mb-6">Add products to your list to compare prices across supermarkets</p>
        <Button asChild className="bg-green-600 hover:bg-green-700">
          <Link href="/search">
            <Plus className="mr-2 h-4 w-4" />
            Browse Products
          </Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
      <div className="md:col-span-2">
        <div className="space-y-4">
          {items.map((item) => {
            // Generic items from "Create list" may not have store prices yet
            const hasPrices = item.prices.length > 0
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
                            {hasPrices ? (
                              <Link href={`/product/${item.productId}`} className="hover:text-green-600">
                                {item.name}
                              </Link>
                            ) : (
                              item.name
                            )}
                          </h3>
                          <div className="mt-1">
                            {!hasPrices ? (
                              <p className="text-sm text-muted-foreground">No price data yet</p>
                            ) : (
                            <select
                              value={item.selectedStore}
                              onChange={(e) => handleStoreSelection(item.id, e.target.value)}
                              aria-label={"Store for " + item.name}
                              className="h-9 rounded-md border bg-background px-2 text-sm"
                            >
                              {item.prices.map((price, idx) => (
                                <option key={idx} value={price.store}>
                                  {price.store}: €{price.price.toFixed(2)}
                                  {price.price === lowestPrice ? " (Best)" : ""}
                                </option>
                              ))}
                            </select>
                            )}
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleRemoveItem(item.id)}
                          aria-label={"Remove " + item.name + " from list"}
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
                            className="h-9 w-9 rounded-r-none bg-transparent"
                            aria-label={"Decrease quantity of " + item.name}
                            onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <Input
                            type="number"
                            value={item.quantity}
                            onChange={(e) => handleQuantityChange(item.id, Number.parseInt(e.target.value) || 1)}
                            aria-label={"Quantity of " + item.name}
                            className="h-9 w-12 rounded-none text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                          />
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-9 w-9 rounded-l-none bg-transparent"
                            aria-label={"Increase quantity of " + item.name}
                            onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>
                        {hasPrices && (
                          <div className="text-right">
                            <div className="font-bold">€{itemTotal.toFixed(2)}</div>
                            <div className="text-xs text-muted-foreground">€{selectedPrice.toFixed(2)} each</div>
                          </div>
                        )}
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
              {/* Where is the whole list cheapest? */}
              <div>
                <h4 className="font-medium mb-1">Where is your list cheapest?</h4>
                <p className="mb-3 text-xs text-muted-foreground">Total for the whole list at each store.</p>
                <div className="space-y-3">
                  {totals.stores.map((basket) => {
                    const isBest = basket === totals.cheapestComplete
                    return (
                      <div
                        key={basket.store}
                        className={`rounded-lg border p-3 ${isBest ? "border-green-200 bg-green-50" : ""}`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="flex items-center font-medium">
                              {basket.store}
                              {isBest && (
                                <Badge variant="outline" className="ml-2 border-green-200 bg-white text-xs text-green-700">
                                  Cheapest
                                </Badge>
                              )}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {basket.complete
                                ? "All " + items.length + " items"
                                : basket.available + " of " + items.length + " items"}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className={`font-bold ${isBest ? "text-green-700" : ""}`}>€{basket.total.toFixed(2)}</div>
                            {basket.complete && totals.cheapestComplete && !isBest && (
                              <div className="text-xs text-muted-foreground">
                                +€{(basket.total - totals.cheapestComplete.total).toFixed(2)}
                              </div>
                            )}
                          </div>
                        </div>
                        {!basket.complete && (
                          <p className="mt-2 text-xs text-muted-foreground">Not available: {basket.missing.join(", ")}</p>
                        )}
                      </div>
                    )
                  })}

                  {totals.split.storeCount > 1 && (
                    <div className="rounded-lg border border-dashed p-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="font-medium">Split across stores</div>
                          <div className="text-xs text-muted-foreground">
                            Each item at its cheapest store ({totals.split.storeCount} stores)
                          </div>
                        </div>
                        <div className="font-bold">€{totals.split.total.toFixed(2)}</div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Summary section */}
              <div className="space-y-2 border-t pt-4">
                <div className="flex justify-between text-sm">
                  <span>Items ({items.length}):</span>
                  <span>{items.reduce((acc, item) => acc + item.quantity, 0)} units</span>
                </div>
                <div className="flex justify-between font-medium">
                  <span>Your selection:</span>
                  <span>€{totals.selectedTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Cheapest option:</span>
                  <span className="text-green-700">€{cheapestOption.toFixed(2)}</span>
                </div>
                {potentialSavings > 0.004 && (
                  <div className="flex justify-between text-sm">
                    <span>You could save:</span>
                    <span className="font-medium text-green-700">€{potentialSavings.toFixed(2)}</span>
                  </div>
                )}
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
                <Button asChild variant="outline" className="w-full bg-transparent">
                  <Link href="/saved-lists">
                    <List className="mr-2 h-4 w-4" />
                    View Saved Lists
                  </Link>
                </Button>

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
