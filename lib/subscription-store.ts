import { create } from "zustand"
import { persist } from "zustand/middleware"

export type SubscriptionPlan = "free" | "plus" | "pro"

interface SubscriptionState {
  currentPlan: SubscriptionPlan
  subscriptionStart: string | null
  subscriptionEnd: string | null
  isActive: boolean
  features: {
    maxLists: number
    maxSearches: number
    hasPriceAlerts: boolean
    hasExport: boolean
    hasRecipes: boolean
    hasAds: boolean
  }
  updateSubscription: (plan: SubscriptionPlan) => void
}

// Define features for each plan
const planFeatures = {
  free: {
    maxLists: 1,
    maxSearches: 10,
    hasPriceAlerts: false,
    hasExport: false,
    hasRecipes: false,
    hasAds: true,
  },
  plus: {
    maxLists: 5,
    maxSearches: Number.POSITIVE_INFINITY,
    hasPriceAlerts: true,
    hasExport: false,
    hasRecipes: false,
    hasAds: true,
  },
  pro: {
    maxLists: Number.POSITIVE_INFINITY,
    maxSearches: Number.POSITIVE_INFINITY,
    hasPriceAlerts: true,
    hasExport: true,
    hasRecipes: true,
    hasAds: false,
  },
}

export const useSubscriptionStore = create<SubscriptionState>()(
  persist(
    (set) => ({
      currentPlan: "free",
      subscriptionStart: null,
      subscriptionEnd: null,
      isActive: true,
      features: planFeatures.free,
      updateSubscription: (plan: SubscriptionPlan) => {
        const now = new Date()
        const start = now.toISOString()

        // Calculate end date (30 days from now)
        const end = new Date(now.setDate(now.getDate() + 30)).toISOString()

        set({
          currentPlan: plan,
          subscriptionStart: start,
          subscriptionEnd: end,
          isActive: true,
          features: planFeatures[plan],
        })
      },
    }),
    {
      name: "subscription-storage",
    },
  ),
)
