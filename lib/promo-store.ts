"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { CatalogProduct } from "@/lib/catalog"
import { PLANS, placementById, type PlacementId, type PlanId } from "@/lib/promo"

export type CampaignStatus = "active" | "paused" | "ended"

export interface Campaign {
  id: string
  store: string
  placement: PlacementId
  /** Exact catalog product when the campaign was created from the catalog, else resolved from the query */
  productId?: string
  productQuery: string
  /** Free text the store writes, e.g. "Free pickup in 2 hours" */
  offerText: string
  budget: number
  spent: number
  days: number
  status: CampaignStatus
  createdAt: string
  impressions: number
  clicks: number
  cartAdds: number
  /** Seeded demo campaign (not created by a user) */
  demo?: boolean
}

/** A plan change made in a store workspace, for the admin "who bought what" list. */
export interface PlanPurchase {
  id: string
  store: string
  plan: PlanId
  price: number
  at: string
}

interface PromoState {
  purchases: PlanPurchase[]
  /** Store whose workspace is being viewed (demo accounts can switch) */
  activeStore: string
  plans: Record<string, PlanId>
  campaigns: Campaign[]
  setActiveStore: (store: string) => void
  setPlan: (store: string, plan: PlanId) => void
  addCampaign: (c: Omit<Campaign, "id" | "spent" | "impressions" | "clicks" | "cartAdds" | "status" | "createdAt">) => Campaign
  setStatus: (id: string, status: CampaignStatus) => void
  track: (id: string, event: "impression" | "click" | "cart") => void
}

const today = () => new Date().toISOString().slice(0, 10)

const SEED: Campaign[] = [
  {
    id: "demo-1", store: "Mercadona", placement: "search_top", productQuery: "queso manchego",
    offerText: "Free pickup in 2 hours", budget: 300, spent: 118.4, days: 30, status: "active", createdAt: "2026-11-10",
    impressions: 18420, clicks: 592, cartAdds: 141, demo: true,
  },
  {
    id: "demo-2", store: "Lidl", placement: "recipe_slot", productQuery: "leche semidesnatada",
    offerText: "Weekly deal: stock up and save", budget: 200, spent: 74.55, days: 30, status: "active", createdAt: "2026-11-14",
    impressions: 3870, clicks: 213, cartAdds: 68, demo: true,
  },
  {
    id: "demo-3", store: "Carrefour", placement: "search_top", productQuery: "leche semidesnatada",
    offerText: "Delivery from €2.50", budget: 250, spent: 96.2, days: 30, status: "active", createdAt: "2026-11-08",
    impressions: 14110, clicks: 481, cartAdds: 109, demo: true,
  },
  {
    id: "demo-4", store: "Dia", placement: "recipe_slot", productQuery: "queso manchego",
    offerText: "Fresh daily", budget: 120, spent: 41.3, days: 14, status: "active", createdAt: "2026-11-20",
    impressions: 2100, clicks: 118, cartAdds: 39, demo: true,
  },
]

export const usePromoStore = create<PromoState>()(
  persist(
    (set) => ({
      activeStore: "Mercadona",
      plans: { Mercadona: "premium", Carrefour: "premium", Lidl: "growth", Dia: "growth", Alcampo: "basic" },
      campaigns: SEED,
      purchases: [],
      setActiveStore: (activeStore) => set({ activeStore }),
      setPlan: (store, plan) =>
        set((s) => ({
          plans: { ...s.plans, [store]: plan },
          purchases: [
            { id: `p-${Date.now().toString(36)}`, store, plan, price: PLANS.find((p) => p.id === plan)!.price, at: new Date().toISOString() },
            ...(s.purchases ?? []),
          ],
        })),
      addCampaign: (c) => {
        const campaign: Campaign = {
          ...c, id: `c-${Date.now().toString(36)}`, spent: 0, impressions: 0, clicks: 0, cartAdds: 0,
          status: "active", createdAt: today(),
        }
        set((s) => ({ campaigns: [campaign, ...s.campaigns] }))
        return campaign
      },
      setStatus: (id, status) => set((s) => ({ campaigns: s.campaigns.map((c) => (c.id === id ? { ...c, status } : c)) })),
      track: (id, event) =>
        set((s) => ({
          campaigns: s.campaigns.map((c) => {
            if (c.id !== id) return c
            if (event === "impression") return { ...c, impressions: c.impressions + 1 }
            if (event === "cart") return { ...c, cartAdds: c.cartAdds + 1 }
            // A click costs the store its CPC; the campaign ends when the budget is used up
            const spent = Math.round((c.spent + placementById(c.placement).cpc) * 100) / 100
            return { ...c, clicks: c.clicks + 1, spent, status: spent >= c.budget ? "ended" : c.status }
          }),
        })),
    }),
    { name: "vela-promo", version: 1 },
  ),
)

export const planOf = (plans: Record<string, PlanId>, store: string): PlanId => plans[store] ?? "basic"

/** The catalog product a campaign promotes (exact id first, then by name; prefers one the store prices). */
export function resolveProduct(c: Pick<Campaign, "productId" | "productQuery" | "store">, products: CatalogProduct[]) {
  if (c.productId) {
    const exact = products.find((p) => p.id === c.productId)
    if (exact) return exact
  }
  const q = c.productQuery.toLowerCase()
  const named = products.filter((p) => p.name.toLowerCase().includes(q))
  return named.find((p) => p.prices.some((x) => x.store === c.store)) ?? named[0] ?? null
}

/** Active campaigns for a placement, best-funded first (stand-in for a real auction). */
export function activeFor(campaigns: Campaign[], placement: PlacementId) {
  return campaigns
    .filter((c) => c.placement === placement && c.status === "active" && c.spent < c.budget)
    .sort((a, b) => b.budget - b.spent - (a.budget - a.spent))
}
