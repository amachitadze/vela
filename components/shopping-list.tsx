"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { Minus, Plus, Trash2, CreditCard, Save, List, ShoppingCart } from "lucide-react"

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
      <div className="rounded-3xl border border-dashed bg-white px-6 py-16 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-green-50 text-green-600">
          <ShoppingCart className="h-7 w-7" aria-hidden="true" />
        </div>
        <h2 className="mb-2 text-2xl font-bold">Your shopping list is empty</h2>
        <p className="mb-6 text-muted-foreground">Add products to your list to compare prices across supermarkets</p>
        <Button asChild size="lg">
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
              <Card key={item.id} className="overflow-hidden transition-shadow hover:shadow-card-hover">
                <CardContent className="p-2 sm:p-3">
                  <div className="flex gap-1 sm:gap-2">
                    <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-white ring-1 ring-border/50 sm:h-32 sm:w-32">
                      <Image src={item.image || "/placeholder.svg"} alt={item.name} fill sizes="128px" className="object-contain p-2" />
                    </div>
                    <div className="flex-1 p-2 sm:p-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-semibold leading-snug">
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
                              className="h-9 max-w-full rounded-full border border-input bg-white px-3 text-sm font-medium shadow-sm transition-colors hover:border-primary/40 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/15"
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
                        <div className="flex items-center rounded-full border bg-white p-0.5 shadow-sm">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="my-0 h-8 w-8"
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
                            className="h-8 w-10 rounded-none border-0 bg-transparent p-0 text-center font-semibold shadow-none hover:border-0 focus-visible:ring-0 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                          />
                          <Button
                            variant="ghost"
                            size="icon"
                            className="my-0 h-8 w-8"
                            aria-label={"Increase quantity of " + item.name}
                            onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>
                        {hasPrices && (
                          <div className="text-right">
                            <div className="text-lg font-bold tabular-nums tracking-tight text-green-700">€{itemTotal.toFixed(2)}</div>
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
        <Card className="sticky top-24 rounded-3xl shadow-soft">
          <CardContent className="p-5 sm:p-6">
            <h3 className="mb-4 text-xl font-bold">Order Summary</h3>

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
                        className={`rounded-2xl border p-3 transition-colors ${isBest ? "border-green-300 bg-green-50 ring-1 ring-green-200" : "bg-white"}`}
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
                      <Button onClick={handleSaveList}>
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
                    <Button className="w-full" onClick={handleCheckoutClick}>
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
                      <Button onClick={handleCheckoutConfirm}>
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
