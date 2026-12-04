"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import CheckoutSteps from "@/components/checkout-steps"
import Link from "next/link"
import { ArrowLeft, CreditCard, Plus } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import DeliveryOptions from "@/components/delivery-options"
import { useAppStore } from "@/lib/store"
import { computeListTotals } from "@/lib/list-totals"
import { useAnalyticsStore } from "@/lib/analytics-store"
import { useRouter } from "next/navigation"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"

export default function CheckoutPage() {
  const { shoppingList } = useAppStore()
  const { trackEvent, abandonCheckout, currentSession } = useAnalyticsStore()
  const [selectedDeliveryMethod, setSelectedDeliveryMethod] = useState("home-delivery")
  const [selectedStore, setSelectedStore] = useState("mixed")
  const [applyLoyaltyCard, setApplyLoyaltyCard] = useState(false)
  const [hasLoyaltyCard, setHasLoyaltyCard] = useState(false)
  const [isAddCardOpen, setIsAddCardOpen] = useState(false)
  const router = useRouter()

  const hasTrackedCheckout = useRef(false)

  useEffect(() => {
    if (currentSession && !hasTrackedCheckout.current) {
      trackEvent("checkout_started", "checkout")
      hasTrackedCheckout.current = true
    }
  }, [currentSession, trackEvent])

  useEffect(() => {
    return () => {
      try {
        const session = useAnalyticsStore.getState().currentSession
        if (session && !session.completed) {
          useAnalyticsStore.getState().abandonCheckout("checkout_page_exit")
        }
      } catch (error) {
        console.error("Error tracking checkout abandonment:", error)
      }
    }
  }, [])

  // Calculate subtotal
  const calculateSubtotal = () => {
    if (selectedStore === "mixed") {
      // Calculate the best price for each item
      return shoppingList.reduce((total, item) => {
        const lowestPrice = (item.prices.length ? Math.min(...item.prices.map((p) => p.price)) : 0)
        return total + lowestPrice * item.quantity
      }, 0)
    } else {
      // Calculate based on selected store
      return shoppingList.reduce((total, item) => {
        const storePrice = item.prices.find((p) => p.store === selectedStore)?.price || 0
        return total + storePrice * item.quantity
      }, 0)
    }
  }

  const subtotal = calculateSubtotal()
  const deliveryFee =
    selectedDeliveryMethod === "home-delivery" || (selectedDeliveryMethod === "store-pickup" && true) ? 3.99 : 0
  const total = subtotal + deliveryFee

  const handleDeliveryMethodChange = useCallback(
    (method: string) => {
      setSelectedDeliveryMethod(method)

      // Track delivery method selection
      try {
        const session = useAnalyticsStore.getState().currentSession
        if (session) {
          trackEvent("checkout_started", "checkout", { deliveryMethod: method })
        }
      } catch (error) {
        console.error("Error tracking delivery method change:", error)
      }

      // If switching to store pickup, ensure mixed selection is not used
      if (method === "store-pickup") {
        // Store names match the price data (e.g. "Mercadona"); pick the cheapest complete store
        const cheapest = computeListTotals(useAppStore.getState().shoppingList).cheapestComplete?.store
        setSelectedStore((prev) => (prev === "mixed" ? cheapest ?? prev : prev))
      }
    },
    [trackEvent],
  )

  const handleStoreChange = useCallback((store: string) => {
    setSelectedStore(store)
  }, [])

  // Mock function to check if user has a loyalty card for the selected store
  useEffect(() => {
    // This would normally fetch from your loyalty cards store
    // For demo purposes, we'll assume the user has a card for "mercadona" and "lidl"
    const hasCard = selectedStore === "mercadona" || selectedStore === "lidl"
    setHasLoyaltyCard(hasCard)

    // Reset the toggle if no card is available
    if (!hasCard) {
      setApplyLoyaltyCard(false)
    }
  }, [selectedStore])

  // Handle proceed to payment
  const handleProceedToPayment = () => {
    // Track payment initiation
    try {
      const session = useAnalyticsStore.getState().currentSession
      if (session) {
        trackEvent("payment_started", "payment", {
          deliveryMethod: selectedDeliveryMethod,
          totalValue: total,
        })
      }
    } catch (error) {
      console.error("Error tracking payment initiation:", error)
    }

    // Save checkout details to session storage for the payment page
    sessionStorage.setItem(
      "checkoutDetails",
      JSON.stringify({
        deliveryMethod: selectedDeliveryMethod,
        store: selectedStore,
        subtotal,
        deliveryFee,
        total,
        applyLoyaltyCard: applyLoyaltyCard,
      }),
    )

    router.push("/list/payment")
  }

  if (shoppingList.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Link href="/list" className="inline-flex items-center text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to shopping list
        </Link>

        <div className="text-center py-12">
          <h1 className="text-2xl font-bold mb-4">Your shopping list is empty</h1>
          <p className="text-muted-foreground mb-6">Add products to your list to proceed with checkout</p>
          <Link href="/search">
            <Button>Browse Products</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Link href="/list" className="inline-flex items-center text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to shopping list
      </Link>

      <div className="mx-auto max-w-4xl">
        <CheckoutSteps current={1} />
        <h1 className="mb-2 text-3xl font-bold sm:text-4xl">Checkout</h1>
        <p className="text-muted-foreground mb-6">Complete your purchase or arrange delivery</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Delivery Options</CardTitle>
                <CardDescription>Choose how you want to receive your groceries</CardDescription>
              </CardHeader>
              <CardContent>
                <DeliveryOptions
                  onDeliveryMethodChange={handleDeliveryMethodChange}
                  onStoreChange={handleStoreChange}
                />
              </CardContent>
            </Card>
          </div>

          <div>
            <Card className="sticky top-20">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  {shoppingList.map((item) => {
                    // Get price based on store selection
                    let price = 0
                    if (selectedStore === "mixed") {
                      price = (item.prices.length ? Math.min(...item.prices.map((p) => p.price)) : 0)
                    } else {
                      price = item.prices.find((p) => p.store === selectedStore)?.price || 0
                    }

                    return (
                      <div key={item.id} className="flex justify-between text-sm">
                        <span>
                          {item.name} × {item.quantity}
                        </span>
                        <span className={price ? "" : "text-muted-foreground"}>{price ? `€${(price * item.quantity).toFixed(2)}` : "No price yet"}</span>
                      </div>
                    )
                  })}
                </div>

                <div className="border-t pt-4">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>€{subtotal.toFixed(2)}</span>
                  </div>
                  {(selectedDeliveryMethod === "home-delivery" ||
                    (selectedDeliveryMethod === "store-pickup" && true)) && (
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>Delivery Fee</span>
                      <span>€{deliveryFee.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold mt-2">
                    <span>Total</span>
                    <span>€{total.toFixed(2)}</span>
                  </div>
                </div>

                <div className="pt-4 text-sm text-muted-foreground">
                  {selectedDeliveryMethod === "self-purchase" ? (
                    <p>Save this list to use it as a shopping checklist when you visit the store.</p>
                  ) : (
                    <p>By proceeding, you'll be redirected to complete your purchase.</p>
                  )}
                </div>

                {/* Loyalty Card Toggle - only show if not mixed store and not self-purchase */}
                {selectedStore !== "mixed" && selectedDeliveryMethod !== "self-purchase" && (
                  <div className="border-t mt-4 pt-4">
                    {hasLoyaltyCard ? (
                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <div className="font-medium text-sm">Apply loyalty card for {selectedStore}</div>
                          <div className="text-xs text-muted-foreground">
                            Use your saved loyalty card for additional discounts
                          </div>
                        </div>
                        <Switch checked={applyLoyaltyCard} onCheckedChange={setApplyLoyaltyCard} />
                      </div>
                    ) : (
                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <div className="font-medium text-sm">No loyalty card for {selectedStore}</div>
                          <div className="text-xs text-muted-foreground">
                            Add a loyalty card to get additional discounts
                          </div>
                        </div>
                        <Button variant="outline" size="sm" onClick={() => setIsAddCardOpen(true)}>
                          <Plus className="h-3 w-3 mr-1" />
                          Add Card
                        </Button>
                      </div>
                    )}
                  </div>
                )}

                {selectedDeliveryMethod !== "self-purchase" && (
                  <Button className="mt-4 w-full" onClick={handleProceedToPayment}>
                    <CreditCard className="mr-2 h-4 w-4" />
                    Proceed to Payment
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Add Loyalty Card Dialog */}
      <Dialog open={isAddCardOpen} onOpenChange={setIsAddCardOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add Loyalty Card for {selectedStore}</DialogTitle>
            <DialogDescription>Add your loyalty card to receive additional discounts.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label htmlFor="cardNumber" className="text-sm font-medium">
                Card Number
              </label>
              <input
                id="cardNumber"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                placeholder="Enter your loyalty card number"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddCardOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                setHasLoyaltyCard(true)
                setApplyLoyaltyCard(true)
                setIsAddCardOpen(false)
              }}
             
            >
              Save Card
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
