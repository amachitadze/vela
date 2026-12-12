"use client"

import type React from "react"
import CheckoutSteps from "@/components/checkout-steps"
import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, CreditCard, ShoppingBag, Truck, MapPin, Check } from "lucide-react"
import { loadStripe } from "@stripe/stripe-js"
import { Elements, useStripe, useElements } from "@stripe/react-stripe-js"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { useAppStore } from "@/lib/store"
import { useAnalyticsStore } from "@/lib/analytics-store"

interface CheckoutDetails {
  deliveryMethod: string
  store: string
  subtotal: number
  deliveryFee: number
  total: number
  applyLoyaltyCard?: boolean
}

// Initialize Stripe with the test publishable key
const stripePromise = loadStripe("pk_test_TYooMQauvdEDq54NiTphI7jx")

export default function PaymentPage() {
  const router = useRouter()
  const { shoppingList, addOrder, deliveryDetails } = useAppStore()
  const analyticsStore = useAnalyticsStore()
  const [checkoutDetails, setCheckoutDetails] = useState<CheckoutDetails | null>(null)
  const [clientSecret, setClientSecret] = useState("")
  const [loading, setLoading] = useState(true)
  const hasTrackedPayment = useRef(false)

  useEffect(() => {
    if (!hasTrackedPayment.current && analyticsStore.currentSession) {
      analyticsStore.trackEvent("payment_started", "payment")
      hasTrackedPayment.current = true
    }

    // Retrieve checkout details from session storage
    const storedDetails = sessionStorage.getItem("checkoutDetails")
    if (storedDetails) {
      setCheckoutDetails(JSON.parse(storedDetails))
    } else {
      // If no details found, redirect back to checkout
      router.push("/list/checkout")
    }

    // In a real app, we would create a payment intent on the server
    // For this demo, we'll simulate it with a timeout
    const timer = setTimeout(() => {
      // This is a fake client secret for demonstration purposes
      setClientSecret("pi_3NJkCpLkdIwHh6Ks0MKBGKqP_secret_vaBwNrt38LVhQeLKmrHVZKhXY")
      setLoading(false)
    }, 1000)

    return () => clearTimeout(timer)
  }, [router, analyticsStore])

  useEffect(() => {
    return () => {
      try {
        const currentState = useAnalyticsStore.getState()
        if (currentState.currentSession && !currentState.currentSession.completed) {
          currentState.abandonCheckout("payment_page_exit")
        }
      } catch (error) {
        console.error("Error tracking payment abandonment:", error)
      }
    }
  }, [])

  if (loading || !checkoutDetails) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto text-center py-12">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/3 mx-auto"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2 mx-auto"></div>
            <div className="h-64 bg-gray-200 rounded w-full mx-auto"></div>
          </div>
        </div>
      </div>
    )
  }

  const { deliveryMethod, store, subtotal, deliveryFee, total } = checkoutDetails

  // Called once the (demo) payment succeeds: record the order so it shows up in My Orders
  const createOrder = () => {
    const items = shoppingList.map((item) => {
      const cheapest = item.prices.length ? item.prices.reduce((a, b) => (b.price < a.price ? b : a)) : null
      return { ...item, selectedStore: store === "mixed" ? (cheapest?.store ?? item.selectedStore) : store }
    })
    addOrder({
      items,
      total,
      status: "processing",
      deliveryMethod,
      deliveryDetails: deliveryDetails ? { ...deliveryDetails, deliveryService: deliveryMethod === "store-pickup" ? "store-pickup" : deliveryDetails.deliveryService } : undefined,
    })
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Link href="/list/checkout" className="inline-flex items-center text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to checkout
      </Link>

      <div className="mx-auto max-w-4xl">
        <CheckoutSteps current={2} />
        <h1 className="mb-2 text-3xl font-bold sm:text-4xl">Payment</h1>
        <p className="text-muted-foreground mb-6">Complete your purchase securely</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Payment Details</CardTitle>
                <CardDescription>Enter your payment information</CardDescription>
              </CardHeader>
              <CardContent>
                {clientSecret && (
                  <Elements stripe={stripePromise} options={{ clientSecret }}>
                    <CheckoutForm total={total} onPaid={createOrder} />
                  </Elements>
                )}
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
                    if (store === "mixed") {
                      price = (item.prices.length ? Math.min(...item.prices.map((p) => p.price)) : 0)
                    } else {
                      price = item.prices.find((p) => p.store === store)?.price || 0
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

                <Separator />

                <div>
                  <h3 className="font-medium mb-2">Delivery Method</h3>
                  <div className="flex items-center text-sm mb-1">
                    {deliveryMethod === "home-delivery" ? (
                      <>
                        <Truck className="h-4 w-4 mr-2 text-green-600" />
                        <span>Home Delivery</span>
                      </>
                    ) : deliveryMethod === "store-pickup" ? (
                      <>
                        <MapPin className="h-4 w-4 mr-2 text-green-600" />
                        <span>Store Pickup</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="h-4 w-4 mr-2 text-green-600" />
                        <span>Self Purchase</span>
                      </>
                    )}
                  </div>
                  <div className="text-sm text-muted-foreground mb-2">
                    From: {store === "mixed" ? "Multiple Stores" : store}
                  </div>
                </div>

                <Separator />

                <div>
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>€{subtotal.toFixed(2)}</span>
                  </div>
                  {deliveryFee > 0 && (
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
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

// Checkout form component with Stripe Elements
function CheckoutForm({ total, onPaid }: { total: number; onPaid: () => void }) {
  const stripe = useStripe()
  const elements = useElements()
  const [error, setError] = useState<string | null>(null)
  const [processing, setProcessing] = useState(false)
  const [succeeded, setSucceeded] = useState(false)
  const router = useRouter()
  const { clearShoppingList } = useAppStore()
  const analyticsStore = useAnalyticsStore()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (!stripe || !elements) {
      // Stripe.js has not loaded yet
      return
    }

    setProcessing(true)

    // In a real app, we would confirm the payment intent here
    // For this demo, we'll simulate a successful payment
    setTimeout(() => {
      setProcessing(false)
      setSucceeded(true)

      // Track successful checkout completion
      if (analyticsStore.currentSession) {
        analyticsStore.completeCheckout({
          totalValue: total,
          deliveryMethod: "home-delivery", // This would come from the actual form data
        })
      }

      onPaid()
      // Clear the shopping list
      clearShoppingList()

      // Redirect to success page after a delay
      setTimeout(() => {
        router.push("/orders")
      }, 2000)
    }, 2000)
  }

  const handlePaymentFailure = (reason: string) => {
    if (analyticsStore.currentSession) {
      analyticsStore.trackEvent("payment_failed", "payment", {
        abandonmentReason: reason,
        totalValue: total,
      })
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {succeeded ? (
        <div className="bg-green-50 p-4 rounded-md text-center">
          <Check className="h-8 w-8 text-green-600 mx-auto mb-2" />
          <h3 className="text-lg font-medium text-green-800">Payment Successful!</h3>
          <p className="text-green-600">Your order has been placed successfully.</p>
          <p className="text-sm text-muted-foreground mt-2">Redirecting to your orders...</p>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            <div className="bg-gray-50 p-4 rounded-md">
              <h3 className="font-medium mb-2">Test Card Information</h3>
              <p className="text-sm text-muted-foreground">Use these details for testing:</p>
              <ul className="text-sm text-muted-foreground mt-1">
                <li>Card number: 4242 4242 4242 4242</li>
                <li>Expiry date: Any future date</li>
                <li>CVC: Any 3 digits</li>
                <li>ZIP: Any 5 digits</li>
              </ul>
            </div>

            <div className="border p-4 rounded-md">
              {/* In a real app, this would be the actual Stripe PaymentElement */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Card Number</label>
                  <input
                    type="text"
                    className="w-full p-2 border rounded-md"
                    placeholder="4242 4242 4242 4242"
                    disabled={processing}
                  />
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2 col-span-1">
                    <label className="text-sm font-medium">Expiry Date</label>
                    <input
                      type="text"
                      className="w-full p-2 border rounded-md"
                      placeholder="MM/YY"
                      disabled={processing}
                    />
                  </div>
                  <div className="space-y-2 col-span-1">
                    <label className="text-sm font-medium">CVC</label>
                    <input
                      type="text"
                      className="w-full p-2 border rounded-md"
                      placeholder="123"
                      disabled={processing}
                    />
                  </div>
                  <div className="space-y-2 col-span-1">
                    <label className="text-sm font-medium">ZIP</label>
                    <input
                      type="text"
                      className="w-full p-2 border rounded-md"
                      placeholder="12345"
                      disabled={processing}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {error && <div className="bg-red-50 p-3 rounded-md text-red-600 text-sm">{error}</div>}

          <Button type="submit" className="w-full" disabled={processing || !stripe}>
            {processing ? (
              <span className="flex items-center">
                <svg
                  className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                Processing...
              </span>
            ) : (
              <span className="flex items-center">
                <CreditCard className="mr-2 h-4 w-4" />
                Pay €{total.toFixed(2)}
              </span>
            )}
          </Button>
        </>
      )}
    </form>
  )
}
