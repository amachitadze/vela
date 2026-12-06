"use client"

import { useEffect, useMemo, useState } from "react"
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { Database } from "lucide-react"

import DemoBadge from "@/components/demo-badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { revenueModel, siteDaily } from "@/lib/promo"
import { usePromoStore } from "@/lib/promo-store"

const num = (n: number) => Math.round(n).toLocaleString("en")
const eur0 = (n: number) => `€${Math.round(n).toLocaleString("en")}`

interface CatalogRow {
  id: string
  prices: { storeId: string; store: string; price: number | null }[]
}

const LiveChip = () => (
  <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-800 ring-1 ring-green-200">
    <Database className="h-3 w-3" aria-hidden="true" />
    Live data
  </span>
)

/** Whole-site view for the super admin: real catalog coverage plus demo traffic and revenue. */
export default function SiteOverview({ onOpen }: { onOpen: (tab: string) => void }) {
  const plans = usePromoStore((s) => s.plans)
  const loadPromo = usePromoStore((s) => s.load)
  const [products, setProducts] = useState<CatalogRow[] | null>(null)
  const [adminCount, setAdminCount] = useState<number | null>(null)

  useEffect(() => {
    void loadPromo()
    fetch("/api/admin/products", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { products: [] }))
      .then((d) => setProducts(d.products ?? []))
      .catch(() => setProducts([]))
    fetch("/api/admin/activity", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setAdminCount(d?.users?.length ?? null))
      .catch(() => {})
  }, [loadPromo])

  const coverage = useMemo(() => {
    if (!products?.length) return []
    const stores = new Map<string, { name: string; priced: number }>()
    for (const p of products)
      for (const r of p.prices) {
        const cur = stores.get(r.storeId) ?? { name: r.store, priced: 0 }
        if (r.price !== null) cur.priced++
        stores.set(r.storeId, cur)
      }
    return [...stores.values()].map((s) => ({ ...s, pct: (s.priced / products.length) * 100 }))
  }, [products])

  const days = useMemo(() => siteDaily(30), [])
  const total = days.reduce(
    (a, d) => ({ visits: a.visits + d.visits, searches: a.searches + d.searches, listAdds: a.listAdds + d.listAdds, recipeViews: a.recipeViews + d.recipeViews }),
    { visits: 0, searches: 0, listAdds: 0, recipeViews: 0 },
  )
  const model = useMemo(() => revenueModel(plans), [plans])
  const chart = days.map((d) => ({ ...d, label: d.date.slice(5) }))
  const pricedEntries = coverage.reduce((a, s) => a + s.priced, 0)

  return (
    <div className="space-y-6">
      {/* Real */}
      <section aria-labelledby="catalog-h">
        <div className="mb-3 flex items-center gap-2">
          <h2 id="catalog-h" className="text-lg font-bold">Catalog and prices</h2>
          <LiveChip />
        </div>
        {products === null ? (
          <Skeleton className="h-40 w-full rounded-2xl" />
        ) : products.length === 0 ? (
          <p className="rounded-2xl bg-white p-6 text-sm text-muted-foreground ring-1 ring-border">
            No catalog data. Sign in with the super admin account to load products and prices.
          </p>
        ) : (
          <div className="grid gap-6 xl:grid-cols-[1fr_1.4fr]">
            <div className="grid grid-cols-2 gap-3">
              <Kpi label="Products" value={num(products.length)} />
              <Kpi label="Prices entered" value={num(pricedEntries)} hint={`of ${num(products.length * (coverage.length || 1))} possible`} />
              <Kpi label="Stores" value={String(coverage.length)} />
              <Kpi label="Store accounts" value={adminCount === null ? "—" : String(adminCount)} hint="Admins and partners" />
            </div>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Price coverage by store</CardTitle>
                <CardDescription>Share of products that have a price</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {coverage.map((s) => (
                  <div key={s.name}>
                    <div className="mb-1 flex justify-between text-sm">
                      <span className="font-medium">{s.name}</span>
                      <span className="tabular-nums text-muted-foreground">
                        {s.priced} of {products.length} · {Math.round(s.pct)}%
                      </span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-gray-200">
                      <div className="h-full rounded-full bg-green-600" style={{ width: `${Math.max(s.pct, 1)}%` }} />
                    </div>
                  </div>
                ))}
                <button onClick={() => onOpen("prices")} className="pt-1 text-sm font-semibold text-primary underline-offset-2 hover:underline">
                  Add or change prices →
                </button>
              </CardContent>
            </Card>
          </div>
        )}
      </section>

      {/* Demo */}
      <section aria-labelledby="traffic-h">
        <div className="mb-3 flex items-center gap-2">
          <h2 id="traffic-h" className="text-lg font-bold">Site traffic, last 30 days</h2>
          <DemoBadge />
        </div>
        <div className="mb-4 grid grid-cols-2 gap-3 xl:grid-cols-5">
          <Kpi label="Visits" value={num(total.visits)} />
          <Kpi label="Searches" value={num(total.searches)} />
          <Kpi label="Added to lists" value={num(total.listAdds)} />
          <Kpi label="Recipe views" value={num(total.recipeViews)} />
          <Kpi label="Monthly revenue" value={eur0(model.last.total)} accent hint="Modelled" />
        </div>
        <Card>
          <CardContent className="pt-6">
            <div className="h-64 w-full" role="img" aria-label="Visits per day for the last 30 days">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chart} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="fillVisits" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#16a34a" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#16a34a" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} interval={4} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={48} />
                  <Tooltip formatter={(v) => [num(Number(v)), "Visits"]} labelFormatter={(l) => `Day ${l}`} />
                  <Area type="monotone" dataKey="visits" stroke="#16a34a" strokeWidth={2.5} fill="url(#fillVisits)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">Illustrative until site analytics are connected.</p>
          </CardContent>
        </Card>
      </section>
    </div>
  )
}

function Kpi({ label, value, hint, accent }: { label: string; value: string; hint?: string; accent?: boolean }) {
  return (
    <div className={`rounded-2xl p-4 ring-1 ${accent ? "bg-green-50 ring-green-200" : "bg-white ring-border"}`}>
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className={`mt-1 text-2xl font-bold tabular-nums ${accent ? "text-green-800" : ""}`}>{value}</p>
      {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}
