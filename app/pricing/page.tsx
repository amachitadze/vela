"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { CheckCircle2, ArrowRight, CreditCard } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { useToast } from "@/components/ui/use-toast"
import { useAuthStore } from "@/lib/auth-store"
import { useSubscriptionStore, type SubscriptionPlan } from "@/lib/subscription-store"

// Pricing plan data - could be moved to a config file or fetched from Supabase
interface PricingPlan {
  id: SubscriptionPlan
  name: string
  price: number
  description: string
  features: string[]
  isPopular: boolean
}

const pricingPlans: PricingPlan[] = [
  {
    id: "free",
    name: "Free",
    price: 0,
    description: "Basic price comparison features",
    features: ["Basic price tracking", "Limited searches (10/day)", "1 shopping list", "Standard support"],
    isPopular: false,
  },
  {
    id: "plus",
    name: "Plus",
    price: 4.99,
    description: "Enhanced features for regular shoppers",
    features: [
      "Unlimited price tracking",
      "Unlimited searches",
      "5 shopping lists",
      "Price drop alerts",
      "Priority support",
    ],
    isPopular: true,
  },
  {
    id: "pro",
    name: "Pro",
    price: 9.99,
    description: "Premium features for power users",
    features: [
      "All Plus features",
      "Unlimited shopping lists",
      "Price history data export",
      "Recipe suggestions based on deals",
      "24/7 premium support",
      "No ads",
    ],
    isPopular: false,
  },
]

export default function PricingPage() {
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null)
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const { toast } = useToast()
  const router = useRouter()
  const { user } = useAuthStore()
  const { currentPlan, updateSubscription } = useSubscriptionStore()

  const handlePlanSelect = (planId: SubscriptionPlan) => {
    // If it's the free plan, just update directly
    if (planId === "free") {
      updateSubscription(planId)
      toast({
        title: "Subscription updated",
        description: "Your subscription has been updated to the Free plan.",
      })
      router.push("/settings")
      return
    }

    // For paid plans, show payment modal
    setSelectedPlan(planId)
    setIsPaymentModalOpen(true)
  }

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsProcessing(true)

    // Simulate payment processing delay
    await new Promise((resolve) => setTimeout(resolve, 1500))

    // Update user's subscription
    if (selectedPlan) {
      updateSubscription(selectedPlan)
    }

    setIsProcessing(false)
    setIsPaymentModalOpen(false)

    toast({
      title: "Payment successful",
      description: `Your subscription has been updated to the ${selectedPlan ? selectedPlan.charAt(0).toUpperCase() + selectedPlan.slice(1) : ""} plan.`,
    })

    router.push("/settings")
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold mb-2">Choose Your Plan</h1>
          <p className="text-muted-foreground">Select the plan that best fits your shopping needs</p>
        </div>

        <div className="grid grid-cols-1 gap-8 pt-3 md:grid-cols-3">
          {pricingPlans.map((plan) => (
            <Card
              key={plan.id}
              className={`relative flex flex-col ${plan.isPopular ? "border-primary shadow-card-hover ring-1 ring-primary md:-translate-y-2" : ""}`}
            >
              {plan.isPopular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground shadow-sm">
                  Most Popular
                </span>
              )}
              <CardHeader>
                <CardTitle>{plan.name}</CardTitle>
                <CardDescription>{plan.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex-grow">
                <div className="mb-4">
                  <span className="text-3xl font-bold">€{plan.price.toFixed(2)}</span>
                  <span className="text-muted-foreground">/month</span>
                </div>
                <ul className="space-y-2 mb-6">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-start">
                      <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mr-2" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter>
                <Button
                  variant={plan.isPopular ? "default" : "outline"}
                  className="w-full"
                  onClick={() => handlePlanSelect(plan.id)}
                  disabled={currentPlan === plan.id}
                >
                  {currentPlan === plan.id
                    ? "Current Plan"
                    : plan.price === 0
                      ? "Select Plan"
                      : `Subscribe €${plan.price.toFixed(2)}/mo`}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>

        <div className="mt-12 bg-neutral p-6 rounded-lg">
          <div className="flex flex-col md:flex-row md:items-center justify-between">
            <div>
              <h3 className="text-lg font-medium mb-1">Need help choosing?</h3>
              <p className="text-muted-foreground">Contact our support team for a personalized recommendation.</p>
            </div>
            <Button className="mt-4 md:mt-0" variant="outline">
              Contact Support
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Payment dialog */}
      <Dialog open={isPaymentModalOpen} onOpenChange={setIsPaymentModalOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Complete Your Subscription</DialogTitle>
            <DialogDescription>
              {selectedPlan &&
                `Enter your payment details to subscribe to the ${
                  selectedPlan.charAt(0).toUpperCase() + selectedPlan.slice(1)
                } plan.`}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handlePaymentSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="card-number">Card Number</Label>
                <Input
                  id="card-number"
                  placeholder="1234 5678 9012 3456"
                  defaultValue="4242 4242 4242 4242" // For demo purposes
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="expiry">Expiry Date</Label>
                  <Input
                    id="expiry"
                    placeholder="MM/YY"
                    defaultValue="12/25" // For demo purposes
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="cvc">CVC</Label>
                  <Input
                    id="cvc"
                    placeholder="123"
                    defaultValue="123" // For demo purposes
                    required
                  />
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="name">Cardholder Name</Label>
                <Input
                  id="name"
                  placeholder="John Smith"
                  defaultValue={user?.name || ""} // Use the user's name if available
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Payment Method</Label>
                <RadioGroup defaultValue="card">
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="card" id="card" />
                    <Label htmlFor="card" className="flex items-center gap-2">
                      <CreditCard className="h-4 w-4" />
                      Credit/Debit Card
                    </Label>
                  </div>
                </RadioGroup>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsPaymentModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isProcessing}>
                {isProcessing
                  ? "Processing..."
                  : `Pay €${pricingPlans.find((plan) => plan.id === selectedPlan)?.price.toFixed(2) || "0.00"}/month`}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
