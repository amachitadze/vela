"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Calendar, CheckCircle2, Package, ExternalLink } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { useSubscriptionStore } from "@/lib/subscription-store"

export function SubscriptionSettings() {
  const { currentPlan, subscriptionStart, subscriptionEnd, features, isActive } = useSubscriptionStore()
  const [startDate, setStartDate] = useState<string>("")
  const [endDate, setEndDate] = useState<string>("")

  useEffect(() => {
    if (subscriptionStart) {
      setStartDate(new Date(subscriptionStart).toLocaleDateString())
    }
    if (subscriptionEnd) {
      setEndDate(new Date(subscriptionEnd).toLocaleDateString())
    }
  }, [subscriptionStart, subscriptionEnd])

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Your Subscription</CardTitle>
            <CardDescription>Manage your subscription plan</CardDescription>
          </div>
          <div>
            <Package className="h-8 w-8 text-primary" />
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-lg bg-neutral p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="text-lg font-semibold capitalize">{currentPlan} Plan</span>
              {isActive && <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full">Active</span>}
            </div>
            <Link href="/pricing">
              <Button variant="outline" size="sm">
                Change Plan
              </Button>
            </Link>
          </div>
          {subscriptionStart && (
            <div className="text-sm text-muted-foreground flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              {currentPlan !== "free" ? (
                <>
                  Billing period: {startDate} - {endDate}
                </>
              ) : (
                <>Started on {startDate}</>
              )}
            </div>
          )}
        </div>

        <div>
          <h3 className="font-medium mb-2">Your Plan Features</h3>
          <ul className="space-y-2">
            <li className="flex items-start">
              <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mr-2" />
              <span>
                {features.maxLists === Number.POSITIVE_INFINITY
                  ? "Unlimited shopping lists"
                  : `${features.maxLists} shopping list${features.maxLists > 1 ? "s" : ""}`}
              </span>
            </li>
            <li className="flex items-start">
              <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mr-2" />
              <span>
                {features.maxSearches === Number.POSITIVE_INFINITY
                  ? "Unlimited searches"
                  : `${features.maxSearches} searches per day`}
              </span>
            </li>
            {features.hasPriceAlerts && (
              <li className="flex items-start">
                <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mr-2" />
                <span>Price drop alerts</span>
              </li>
            )}
            {features.hasExport && (
              <li className="flex items-start">
                <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mr-2" />
                <span>Price history data export</span>
              </li>
            )}
            {features.hasRecipes && (
              <li className="flex items-start">
                <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mr-2" />
                <span>Recipe suggestions based on deals</span>
              </li>
            )}
            {!features.hasAds && (
              <li className="flex items-start">
                <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mr-2" />
                <span>Ad-free experience</span>
              </li>
            )}
          </ul>
        </div>
      </CardContent>
      <CardFooter className="border-t pt-4 flex flex-col items-start">
        <Link href="/pricing" className="text-primary hover:underline mb-2 flex items-center">
          <ExternalLink className="h-4 w-4 mr-1" />
          View all plan options and pricing
        </Link>
        {currentPlan !== "free" && (
          <Button variant="ghost" className="text-destructive hover:text-destructive hover:bg-destructive/10" size="sm">
            Cancel subscription
          </Button>
        )}
      </CardFooter>
    </Card>
  )
}
