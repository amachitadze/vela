/**
 * Store promotion model: plans, ad placements, forecasts and DEMO analytics.
 *
 * Everything numeric here is an assumption or a seeded demo number — there is no real traffic or billing yet.
 * Prices and benchmarks are illustrative and must be validated with pilot stores before any are charged.
 */

export type PlanId = "basic" | "growth" | "premium"
export type PlacementId = "search_top" | "recipe_slot" | "home_banner"

export interface PromoPlan {
  id: PlanId
  name: string
  /** € per month (illustrative) */
  price: number
  tagline: string
  features: string[]
  highlight?: boolean
}

export const PLANS: PromoPlan[] = [
  {
    id: "basic",
    name: "Basic",
    price: 0,
    tagline: "Get listed and be found",
    features: ["Store profile and price listings", "Pay-as-you-go sponsored search", "Weekly performance summary"],
  },
  {
    id: "growth",
    name: "Growth",
    price: 99,
    tagline: "Turn views into baskets",
    highlight: true,
    features: [
      "Everything in Basic",
      "Sponsored recipe slots (buyers with a recipe in hand)",
      "“Verified store” badge",
      "Offers and promotions with your own wording",
      "Full statistics: views, clicks, add-to-list, ROI",
    ],
  },
  {
    id: "premium",
    name: "Premium",
    price: 249,
    tagline: "Lead the category",
    features: [
      "Everything in Growth",
      "Homepage banner placement",
      "Priority among sponsored results",
      "Competitor price insight for your products",
      "Dedicated account manager",
    ],
  },
]

const PLAN_RANK: Record<PlanId, number> = { basic: 0, growth: 1, premium: 2 }
export const planAtLeast = (have: PlanId, need: PlanId) => PLAN_RANK[have] >= PLAN_RANK[need]

export interface Placement {
  id: PlacementId
  label: string
  where: string
  why: string
  minPlan: PlanId
  /** € per click (illustrative) */
  cpc: number
  /** € per 1,000 views (illustrative) */
  cpm: number
  /** Demo benchmarks used by the forecast */
  dailyImpressions: number
  ctr: number
  cartRate: number
}

export const PLACEMENTS: Placement[] = [
  {
    id: "search_top",
    label: "Sponsored search result",
    where: "Top of search results when your product matches",
    why: "Reaches people actively comparing prices right now.",
    minPlan: "basic",
    cpc: 0.2,
    cpm: 6,
    dailyImpressions: 4000,
    ctr: 0.032,
    cartRate: 0.24,
  },
  {
    id: "recipe_slot",
    label: "Recipe shopping slot",
    where: "Inside “Shop this recipe” for recipes that use your product",
    why: "The buyer already has a recipe and needs the ingredient — the strongest buying intent on the site.",
    minPlan: "growth",
    cpc: 0.35,
    cpm: 12,
    dailyImpressions: 1500,
    ctr: 0.055,
    cartRate: 0.32,
  },
  {
    id: "home_banner",
    label: "Homepage banner",
    where: "Banner on the home page",
    why: "Broad awareness for a store-wide offer or a new opening.",
    minPlan: "premium",
    cpc: 0.12,
    cpm: 2,
    dailyImpressions: 9000,
    ctr: 0.011,
    cartRate: 0.12,
  },
]

export const placementById = (id: PlacementId) => PLACEMENTS.find((p) => p.id === id)!

export interface Forecast {
  impressions: number
  clicks: number
  cartAdds: number
  spend: number
  /** True when the audience for this placement runs out before the budget does */
  capped: boolean
}

/** Estimate what a budget buys on a placement over a number of days. */
export function forecast(placementId: PlacementId, budget: number, days: number): Forecast {
  const p = placementById(placementId)
  const maxClicks = Math.floor(p.dailyImpressions * days * p.ctr)
  const affordable = Math.floor(budget / p.cpc)
  const clicks = Math.min(affordable, maxClicks)
  return {
    impressions: Math.round(clicks / p.ctr),
    clicks,
    cartAdds: Math.round(clicks * p.cartRate),
    spend: Math.round(clicks * p.cpc * 100) / 100,
    capped: affordable > maxClicks,
  }
}

export type Billing = "cpm" | "cpc"

/** Same as forecast, for a chosen billing model: per 1,000 views (cpm) or per click (cpc). */
export function forecastBilled(placementId: PlacementId, budget: number, days: number, billing: Billing): Forecast {
  if (billing === "cpc") return forecast(placementId, budget, days)
  const p = placementById(placementId)
  const maxViews = p.dailyImpressions * days
  const affordable = Math.floor((budget / p.cpm) * 1000)
  const impressions = Math.min(affordable, maxViews)
  const clicks = Math.round(impressions * p.ctr)
  return {
    impressions,
    clicks,
    cartAdds: Math.round(clicks * p.cartRate),
    spend: Math.round((impressions / 1000) * p.cpm * 100) / 100,
    capped: affordable > maxViews,
  }
}

/* ---------- Demo analytics (seeded, deterministic) ---------- */

function hash(str: string): number {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

export function seeded(seed: string): () => number {
  let a = hash(seed)
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Relative size of a store's audience in the demo */
const SCALE: Record<string, number> = {
  Mercadona: 1,
  Carrefour: 0.82,
  Lidl: 0.74,
  Dia: 0.46,
  Alcampo: 0.4,
  "Fresh Fruits Co.": 0.17,
  "La Casa del Pan": 0.12,
  "Organic Market": 0.1,
}
export const scaleOf = (store: string) => SCALE[store] ?? 0.15

export interface DayStat {
  date: string
  /** Times the store's prices were shown to shoppers */
  views: number
  /** Shoppers who opened the store's product or went to its site */
  clicks: number
  cartAdds: number
}

export function dailyStats(store: string, days = 30, today = new Date()): DayStat[] {
  const rnd = seeded("daily:" + store)
  const scale = scaleOf(store)
  const out: DayStat[] = []
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(d.getDate() - i)
    const weekend = d.getDay() === 0 || d.getDay() === 6 ? 1.18 : 1
    const trend = 1 + (days - i) * 0.006
    const views = Math.round((2400 + rnd() * 700) * scale * weekend * trend)
    const clicks = Math.round(views * (0.058 + rnd() * 0.02))
    const cartAdds = Math.round(clicks * (0.27 + rnd() * 0.07))
    out.push({ date: d.toISOString().slice(0, 10), views, clicks, cartAdds })
  }
  return out
}

export const sumStats = (rows: DayStat[]) =>
  rows.reduce(
    (a, r) => ({ views: a.views + r.views, clicks: a.clicks + r.clicks, cartAdds: a.cartAdds + r.cartAdds }),
    { views: 0, clicks: 0, cartAdds: 0 },
  )

/** Demo average basket value used to estimate attributed sales (assumption) */
export const AVG_BASKET_EUR = 22
/** Share of add-to-list actions that become a purchase (assumption) */
export const PURCHASE_RATE = 0.35

export interface ProductStat {
  views: number
  clicks: number
  cartAdds: number
}

export function productStat(store: string, productKey: string): ProductStat {
  const rnd = seeded(`prod:${store}:${productKey}`)
  const views = Math.round((180 + rnd() * 900) * Math.max(scaleOf(store), 0.3))
  const clicks = Math.round(views * (0.05 + rnd() * 0.05))
  return { views, clicks, cartAdds: Math.round(clicks * (0.25 + rnd() * 0.12)) }
}

/* ---------- Demo partner book for the admin revenue view ---------- */

export interface DemoPartner {
  store: string
  plan: PlanId
  /** Months as a customer, 1..6 */
  tenure: number
}

export const DEMO_PARTNERS: DemoPartner[] = [
  { store: "Mercadona", plan: "premium", tenure: 6 },
  { store: "Carrefour", plan: "premium", tenure: 5 },
  { store: "Lidl", plan: "growth", tenure: 6 },
  { store: "Dia", plan: "growth", tenure: 4 },
  { store: "Alcampo", plan: "basic", tenure: 3 },
  { store: "Fresh Fruits Co.", plan: "growth", tenure: 4 },
  { store: "La Casa del Pan", plan: "basic", tenure: 2 },
  { store: "Organic Market", plan: "basic", tenure: 1 },
]

export interface PartnerRevenueMonth {
  month: string
  subscription: number
  search: number
  recipe: number
  banner: number
}

/** Last 6 calendar months of demo revenue for one partner (oldest first). */
export function partnerRevenue(p: DemoPartner, today = new Date()): PartnerRevenueMonth[] {
  const plan = PLANS.find((x) => x.id === p.plan)!
  const rnd = seeded("rev:" + p.store)
  const rows: PartnerRevenueMonth[] = []
  for (let i = 5; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth() - i, 1)
    const active = i < p.tenure
    const growth = 0.55 + (5 - i) * 0.09
    const sc = scaleOf(p.store)
    const q = (v: number) => Math.round(v * 100) / 100
    rows.push({
      month: d.toLocaleString("en", { month: "short" }),
      subscription: active ? plan.price : 0,
      search: active ? q((60 + rnd() * 60) * 10 * sc * growth * 0.2) : 0,
      recipe: active && planAtLeast(p.plan, "growth") ? q((40 + rnd() * 50) * 10 * sc * growth * 0.25) : 0,
      banner: active && p.plan === "premium" ? q((25 + rnd() * 30) * 10 * sc * growth * 0.2) : 0,
    })
  }
  return rows
}

/** Every store a workspace can be opened for (the five server stores plus demo local shops). */
export const WORKSPACE_STORES = DEMO_PARTNERS.map((p) => p.store)

export const REVENUE_SOURCES = [
  { key: "subscription", label: "Plans", color: "#15803d" },
  { key: "search", label: "Sponsored search", color: "#ca8a04" },
  { key: "recipe", label: "Recipe slots", color: "#2563eb" },
  { key: "banner", label: "Homepage banner", color: "#9333ea" },
] as const

export type RevenueSource = (typeof REVENUE_SOURCES)[number]["key"]

/**
 * Revenue model for the admin console. A store's plan comes from `plans` (what the store actually picked in this
 * demo) and falls back to the demo book, so a plan change made in a store workspace shows up here immediately.
 */
export function revenueModel(plans: Record<string, PlanId>, today = new Date()) {
  const per = DEMO_PARTNERS.map((p) => {
    const partner: DemoPartner = { ...p, plan: plans[p.store] ?? p.plan }
    return { partner, months: partnerRevenue(partner, today) }
  })
  const byMonth = per[0].months.map((m, i) => {
    const row = { month: m.month, subscription: 0, search: 0, recipe: 0, banner: 0, total: 0 }
    per.forEach(({ months }) => {
      row.subscription += months[i].subscription
      row.search += months[i].search
      row.recipe += months[i].recipe
      row.banner += months[i].banner
    })
    row.total = row.subscription + row.search + row.recipe + row.banner
    return row
  })
  const stores = per
    .map(({ partner, months }) => {
      const m = months[months.length - 1]
      const monthTotal = m.subscription + m.search + m.recipe + m.banner
      const sixTotal = months.reduce((a, r) => a + r.subscription + r.search + r.recipe + r.banner, 0)
      return { partner, m, monthTotal, sixTotal }
    })
    .sort((a, b) => b.monthTotal - a.monthTotal)
  return { byMonth, last: byMonth[byMonth.length - 1], prev: byMonth[byMonth.length - 2], stores }
}

export interface SiteDay {
  date: string
  visits: number
  searches: number
  listAdds: number
  recipeViews: number
}

/** Demo whole-site traffic (no analytics are connected yet). */
export function siteDaily(days = 30, today = new Date()): SiteDay[] {
  const rnd = seeded("site")
  const out: SiteDay[] = []
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(d.getDate() - i)
    const weekend = d.getDay() === 0 || d.getDay() === 6 ? 1.2 : 1
    const trend = 1 + (days - i) * 0.008
    const visits = Math.round((5200 + rnd() * 1200) * weekend * trend)
    out.push({
      date: d.toISOString().slice(0, 10),
      visits,
      searches: Math.round(visits * (0.62 + rnd() * 0.08)),
      listAdds: Math.round(visits * (0.21 + rnd() * 0.05)),
      recipeViews: Math.round(visits * (0.17 + rnd() * 0.05)),
    })
  }
  return out
}