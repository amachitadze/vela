"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { ArrowRight, Lock } from "lucide-react"

import ProtectedRoute from "@/components/protected-route"
import PromoShell from "@/components/partner/promo-shell"
import DemoBadge from "@/components/demo-badge"
import { useCatalog } from "@/components/catalog-provider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AVG_BASKET_EUR, PURCHASE_RATE, dailyStats, planAtLeast, productStat, sumStats } from "@/lib/promo"
import { planOf, usePromoStore } from "@/lib/promo-store"
import { useWorkspace } from "@/hooks/use-workspace"

const num = (n: number) => Math.round(n).toLocaleString("en")
const eur = (n: number) => `€${n.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

const METRICS = [
  { key: "views", label: "Views", color: "#16a34a" },
  { key: "clicks", label: "Clicks", color: "#ca8a04" },
  { key: "cartAdds", label: "Added to lists", color: "#2563eb" },
] as const

export default function PartnerStatsPage() {
  const { products } = useCatalog()
  const { store } = useWorkspace()
  const plans = usePromoStore((s) => s.plans)
  const setPlan = usePromoStore((s) => s.setPlan)
  const allCampaigns = usePromoStore((s) => s.campaigns)
  const plan = planOf(plans, store)
  const full = planAtLeast(plan, "growth")
  const [metric, setMetric] = useState<(typeof METRICS)[number]["key"]>("views")

  const rows = useMemo(() => dailyStats(store, 30), [store])
  const total = useMemo(() => sumStats(rows), [rows])
  const half = useMemo(() => ({ a: sumStats(rows.slice(0, 15)), b: sumStats(rows.slice(15)) }), [rows])
  const trend = (k: "views" | "clicks" | "cartAdds") => (half.a[k] ? ((half.b[k] - half.a[k]) / half.a[k]) * 100 : 0)

  const campaigns = allCampaigns.filter((c) => c.store === store)
  const paid = campaigns.reduce(
    (a, c) => ({ spent: a.spent + c.spent, clicks: a.clicks + c.clicks, cartAdds: a.cartAdds + c.cartAdds, impressions: a.impressions + c.impressions }),
    { spent: 0, clicks: 0, cartAdds: 0, impressions: 0 },
  )

  const purchases = total.cartAdds * PURCHASE_RATE
  const sales = purchases * AVG_BASKET_EUR
  const paidSales = paid.cartAdds * PURCHASE_RATE * AVG_BASKET_EUR
  const roi = paid.spent > 0 ? paidSales / paid.spent : 0
  const ctr = total.views ? (total.clicks / total.views) * 100 : 0

  const topProducts = useMemo(
    () =>
      products
        .filter((p) => p.prices.some((x) => x.store === store))
        .map((p) => ({ p, s: productStat(store, p.id), price: p.prices.find((x) => x.store === store)!.price }))
        .sort((a, b) => b.s.views - a.s.views)
        .slice(0, 8),
    [products, store],
  )
  const promoted = new Set(campaigns.map((c) => c.productQuery.toLowerCase()))

  const current = METRICS.find((m) => m.key === metric)!
  const chartData = rows.map((r) => ({ ...r, label: r.date.slice(5) }))

  return (
    <ProtectedRoute>
      <PromoShell
        title="Statistics"
        subtitle="See how shoppers find your products and what that is worth. The last 30 days."
      >
        <div className="mb-6 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <DemoBadge />
          <span>Traffic numbers are illustrative until real shopper data is connected. Campaign counters also include live clicks from this demo.</span>
        </div>

        {/* KPIs */}
        <section aria-label="Key numbers" className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Kpi label="Views" value={num(total.views)} delta={trend("views")} hint="Your prices shown to shoppers" />
          <Kpi label="Clicks" value={num(total.clicks)} delta={trend("clicks")} hint={`${ctr.toFixed(1)}% of views`} />
          <Kpi label="Added to lists" value={num(total.cartAdds)} delta={trend("cartAdds")} hint="Intent to buy from you" />
          <Kpi label="Est. sales" value={eur(sales)} hint={`~${num(purchases)} baskets at ${eur(AVG_BASKET_EUR)}`} accent />
        </section>

        {/* Chart */}
        <Card className="mb-6">
          <CardHeader className="flex flex-col gap-3 space-y-0 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Daily trend</CardTitle>
              <CardDescription>Last 30 days</CardDescription>
            </div>
            <div role="tablist" aria-label="Metric" className="flex gap-1 rounded-full bg-muted p-1">
              {METRICS.map((m) => (
                <button
                  key={m.key}
                  role="tab"
                  aria-selected={metric === m.key}
                  onClick={() => setMetric(m.key)}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm ${
                    metric === m.key ? "bg-white shadow-soft" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full" role="img" aria-label={`${current.label} per day for the last 30 days`}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="fillMetric" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={current.color} stopOpacity={0.35} />
                      <stop offset="100%" stopColor={current.color} stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} interval={4} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={44} />
                  <Tooltip formatter={(v) => [num(Number(v)), current.label]} labelFormatter={(l) => `Day ${l}`} />
                  <Area type="monotone" dataKey={metric} stroke={current.color} strokeWidth={2.5} fill="url(#fillMetric)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {!full && (
          <Card className="mb-6 border-yellow-300 bg-yellow-50">
            <CardContent className="flex flex-col items-start gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex gap-3">
                <Lock className="mt-0.5 h-5 w-5 shrink-0 text-yellow-800" aria-hidden="true" />
                <div>
                  <p className="font-bold">The funnel, return on spend and product ranking are on the Growth plan</p>
                  <p className="text-sm text-yellow-900">See which products bring baskets and what each euro of advertising returns.</p>
                </div>
              </div>
              <Button onClick={() => setPlan(store, "growth")}>Upgrade to Growth</Button>
            </CardContent>
          </Card>
        )}

        <div className={`grid gap-6 lg:grid-cols-2 ${full ? "" : "pointer-events-none select-none opacity-40 blur-[2px]"}`} aria-hidden={!full}>
          {/* Funnel */}
          <Card>
            <CardHeader>
              <CardTitle>From view to basket</CardTitle>
              <CardDescription>How shoppers move through your listings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { label: "Views", value: total.views },
                { label: "Clicks", value: total.clicks },
                { label: "Added to lists", value: total.cartAdds },
                { label: "Est. purchases", value: purchases },
              ].map((step, i, arr) => (
                <div key={step.label}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="font-medium">{step.label}</span>
                    <span className="tabular-nums">
                      <strong>{num(step.value)}</strong>
                      {i > 0 && arr[i - 1].value > 0 && (
                        <span className="ml-2 text-xs text-muted-foreground">{((step.value / arr[i - 1].value) * 100).toFixed(1)}% of previous</span>
                      )}
                    </span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-gray-200">
                    <div className="h-full rounded-full bg-green-600" style={{ width: `${Math.max(2, (step.value / total.views) * 100)}%` }} />
                  </div>
                </div>
              ))}
              <p className="text-xs text-muted-foreground">
                Purchases and sales are estimates: {Math.round(PURCHASE_RATE * 100)}% of list additions convert, average basket {eur(AVG_BASKET_EUR)}.
              </p>
            </CardContent>
          </Card>

          {/* ROI */}
          <Card>
            <CardHeader>
              <CardTitle>Return on advertising</CardTitle>
              <CardDescription>All your campaigns</CardDescription>
            </CardHeader>
            <CardContent>
              <dl className="grid grid-cols-2 gap-3">
                <Kpi label="Spent" value={eur(paid.spent)} small />
                <Kpi label="Paid clicks" value={num(paid.clicks)} small />
                <Kpi label="Cost per list add" value={paid.cartAdds ? eur(paid.spent / paid.cartAdds) : "—"} small />
                <Kpi label="Est. return" value={paid.spent ? `${roi.toFixed(1)}×` : "—"} small accent />
              </dl>
              <p className="mt-4 text-sm text-muted-foreground">
                {paid.spent > 0
                  ? `Every €1 spent is estimated to bring back ${eur(roi)} in baskets.`
                  : "You have no campaign spend yet. Start one to see the return."}
              </p>
              <Button asChild className="mt-4 w-full" variant="outline">
                <Link href="/partner/promote">
                  Manage campaigns <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Products */}
        <Card className={`mt-6 ${full ? "" : "pointer-events-none select-none opacity-40 blur-[2px]"}`} aria-hidden={!full}>
          <CardHeader>
            <CardTitle>Your most viewed products</CardTitle>
            <CardDescription>Promote the ones shoppers already look at</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {topProducts.length === 0 ? (
              <p className="p-6 text-sm text-muted-foreground">No products with {store} prices yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-y bg-muted/40 text-left">
                      <th scope="col" className="p-3 pl-6 font-medium">Product</th>
                      <th scope="col" className="p-3 text-right font-medium">Price</th>
                      <th scope="col" className="p-3 text-right font-medium">Views</th>
                      <th scope="col" className="p-3 text-right font-medium">Clicks</th>
                      <th scope="col" className="p-3 text-right font-medium">Added</th>
                      <th scope="col" className="p-3 pr-6 text-right font-medium"><span className="sr-only">Promote</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {topProducts.map(({ p, s, price }) => (
                      <tr key={p.id} className="border-b last:border-0">
                        <td className="p-3 pl-6 font-medium">{p.name}</td>
                        <td className="p-3 text-right tabular-nums">{eur(price)}</td>
                        <td className="p-3 text-right tabular-nums">{num(s.views)}</td>
                        <td className="p-3 text-right tabular-nums">{num(s.clicks)}</td>
                        <td className="p-3 text-right tabular-nums">{num(s.cartAdds)}</td>
                        <td className="p-3 pr-6 text-right">
                          {[...promoted].some((q) => p.name.toLowerCase().includes(q)) ? (
                            <span className="text-xs font-semibold text-green-700">Promoted</span>
                          ) : (
                            <Button asChild size="sm" variant="outline">
                              <Link href="/partner/promote">Promote</Link>
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </PromoShell>
    </ProtectedRoute>
  )
}

function Kpi({ label, value, delta, hint, accent, small }: { label: string; value: string; delta?: number; hint?: string; accent?: boolean; small?: boolean }) {
  return (
    <div className={`rounded-2xl p-4 ring-1 ${accent ? "bg-green-50 ring-green-200" : "bg-white ring-border"}`}>
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className={`mt-1 font-bold tabular-nums ${small ? "text-xl" : "text-2xl"} ${accent ? "text-green-800" : ""}`}>{value}</p>
      <p className="mt-0.5 text-xs text-muted-foreground">
        {delta !== undefined && (
          <span className={`mr-1 font-semibold ${delta >= 0 ? "text-green-700" : "text-red-600"}`}>
            {delta >= 0 ? "▲" : "▼"} {Math.abs(delta).toFixed(1)}%
          </span>
        )}
        {hint}
      </p>
    </div>
  )
}
