"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { CatalogProduct } from "@/lib/catalog"
import type { Billing, PlacementId, PlanId } from "@/lib/promo"

export type CampaignStatus = "active" | "paused" | "ended"

export interface Campaign {
  id: string
  /** Store name, e.g. "Mercadona" */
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
  /** cpm = pay per 1,000 views, cpc = pay per click */
  billing: Billing
}

/** A limited-time price cut running on one product in one store. */
export interface Offer {
  id: string
  store: string
  productId: string
  productName: string
  percent: number
  oldPrice: number
  newPrice: number
  endsAt: string
  status: "active" | "ended"
  createdAt: string
}

/** A plan change made in a store workspace, for the admin "who bought what" list. */
export interface PlanPurchase {
  id: string
  store: string
  plan: PlanId
  price: number
  at: string
}

export type ActionResult = { ok: boolean; reason?: string; [k: string]: unknown }

interface PromoState {
  /** Store whose workspace is being viewed (demo accounts can switch) */
  activeStore: string
  plans: Record<string, PlanId>
  /** Full data for the signed-in store (or the whole site for the super admin) */
  campaigns: Campaign[]
  offers: Offer[]
  purchases: PlanPurchase[]
  /** Running campaigns visible to shoppers (no budgets) */
  live: Campaign[]
  /** true once the server accepted our session; false = browsing without a store/admin account */
  authed: boolean | null
  loading: boolean
  setActiveStore: (store: string) => void
  load: () => Promise<void>
  loadLive: () => Promise<void>
  setPlan: (store: string, plan: PlanId) => Promise<ActionResult>
  addCampaign: (c: {
    store: string
    placement: PlacementId
    productId?: string
    productQuery: string
    offerText: string
    budget: number
    days: number
    billing: Billing
  }) => Promise<ActionResult>
  setStatus: (id: string, status: CampaignStatus) => Promise<ActionResult>
  startOffer: (store: string, productId: string, percent: number, days: number) => Promise<ActionResult>
  endOffer: (id: string) => Promise<ActionResult>
  simulate: (store: string, visitors: number) => Promise<ActionResult>
  track: (id: string, event: "impression" | "click" | "cart") => void
}

const storeId = (name: string) => name.toLowerCase()

export async function post(body: unknown): Promise<ActionResult> {
  try {
    const r = await fetch("/api/admin/promo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })
    const d = await r.json().catch(() => ({}))
    if (r.status === 401) return { ok: false, reason: "signin" }
    if (r.status === 403) return { ok: false, reason: "forbidden" }
    return { ok: r.ok && d.ok !== false, ...d }
  } catch {
    return { ok: false, reason: "network" }
  }
}

const fromServer = (c: any): Campaign => ({
  id: c.id,
  store: c.store,
  placement: c.placement,
  productId: c.productId ?? undefined,
  productQuery: c.productQuery,
  offerText: c.offerText,
  budget: c.budget,
  spent: c.spent,
  days: c.days,
  status: c.status,
  createdAt: String(c.createdAt).slice(0, 10),
  impressions: c.impressions,
  clicks: c.clicks,
  cartAdds: c.cartAdds,
  demo: c.demo,
  billing: c.billing === "cpm" ? "cpm" : "cpc",
})

export const usePromoStore = create<PromoState>()(
  persist(
    (set, get) => ({
      activeStore: "Mercadona",
      plans: {},
      campaigns: [],
      offers: [],
      purchases: [],
      live: [],
      authed: null,
      loading: false,
      setActiveStore: (activeStore) => set({ activeStore }),

      load: async () => {
        set({ loading: true })
        try {
          const r = await fetch("/api/admin/promo", { cache: "no-store" })
          if (!r.ok) {
            set({ authed: false, loading: false })
            return
          }
          const d = await r.json()
          set({
            authed: true,
            loading: false,
            plans: d.plans ?? {},
            campaigns: (d.campaigns ?? []).map(fromServer),
            offers: d.offers ?? [],
            purchases: (d.purchases ?? []).map((p: any) => ({ id: String(p.id), store: p.store, plan: p.plan, price: p.price, at: p.at })),
          })
        } catch {
          set({ loading: false })
        }
      },

      loadLive: async () => {
        try {
          const d = await fetch("/api/promo/active", { cache: "no-store" }).then((r) => r.json())
          set({
            live: (d.campaigns ?? []).map((c: any): Campaign => ({
              id: c.id, store: c.store, placement: c.placement, productId: c.productId ?? undefined,
              productQuery: c.productQuery, offerText: c.offerText, budget: 1, spent: 0, days: 0,
              status: "active", createdAt: "", impressions: 0, clicks: 0, cartAdds: 0, billing: c.billing === "cpm" ? "cpm" : "cpc",
            })),
          })
        } catch {
          /* keep what we have */
        }
      },

      setPlan: async (store, plan) => {
        const r = await post({ action: "plan", storeId: storeId(store), plan })
        if (r.ok) await get().load()
        return r
      },
      addCampaign: async (c) => {
        const r = await post({
          action: "campaign.create",
          storeId: storeId(c.store),
          placement: c.placement,
          productId: c.productId ?? null,
          productQuery: c.productQuery,
          offerText: c.offerText,
          budget: c.budget,
          days: c.days,
          billing: c.billing,
        })
        if (r.ok) {
          await get().load()
          void get().loadLive()
        }
        return r
      },
      setStatus: async (id, status) => {
        const r = await post({ action: "campaign.status", id, status })
        if (r.ok) {
          await get().load()
          void get().loadLive()
        }
        return r
      },
      startOffer: async (store, productId, percent, days) => {
        const r = await post({ action: "offer.start", storeId: storeId(store), productId, percent, days })
        if (r.ok) await get().load()
        return r
      },
      endOffer: async (id) => {
        const r = await post({ action: "offer.end", id })
        if (r.ok) await get().load()
        return r
      },
      simulate: async (store, visitors) => {
        const r = await post({ action: "simulate", storeId: storeId(store), visitors })
        if (r.ok) {
          await get().load()
          void get().loadLive()
        }
        return r
      },

      // Counted and charged by the server; the browser only reports what the shopper did.
      track: (id, event) => {
        void fetch("/api/promo/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, event }),
          keepalive: true,
        }).catch(() => {})
      },
    }),
    { name: "vela-promo", version: 2, partialize: (s) => ({ activeStore: s.activeStore }) },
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
  return campaigns.filter((c) => c.placement === placement && c.status === "active" && c.spent < c.budget)
}
