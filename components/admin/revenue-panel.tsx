"use client"

import { useEffect, useMemo } from "react"
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { Download } from "lucide-react"

import DemoBadge from "@/components/demo-badge"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { DEMO_PARTNERS, PLANS, REVENUE_SOURCES, placementById, revenueModel, type RevenueSource } from "@/lib/promo"
import { usePromoStore } from "@/lib/promo-store"

const eur = (n: number) => `€${n.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
const eur0 = (n: number) => `€${Math.round(n).toLocaleString("en")}`

const planBadge = (plan: string) =>
  plan === "premium"
    ? "bg-purple-100 text-purple-800 hover:bg-purple-100"
    : plan === "growth"
      ? "bg-green-100 text-green-800 hover:bg-green-100"
      : "bg-gray-100 text-gray-700 hover:bg-gray-100"

/** Who pays what: revenue by source and by store, plus the plans and campaigns stores actually bought. */
export default function RevenuePanel() {
  const plans = usePromoStore((s) => s.plans)
  const campaigns = usePromoStore((s) => s.campaigns)
  const purchases = usePromoStore((s) => s.purchases) ?? []
  const load = usePromoStore((s) => s.load)
  useEffect(() => {
    void load()
  }, [load])

  const model = useMemo(() => revenueModel(plans), [plans])
  const mrr = model.last.total
  const growth = model.prev.total ? ((mrr - model.prev.total) / model.prev.total) * 100 : 0
  const adRevenue = model.last.search + model.last.recipe + model.last.banner
  const paying = model.stores.filter((s) => s.partner.plan !== "basic").length

  const exportCsv = () => {
    const head = ["Store", "Plan", "Plans", "Sponsored search", "Recipe slots", "Homepage banner", "Month total", "6-month total"]
    const lines = model.stores.map(({ partner, m, monthTotal, sixTotal }) =>
      [partner.store, partner.plan, m.subscription, m.search, m.recipe, m.banner, monthTotal.toFixed(2), sixTotal.toFixed(2)].join(","),
    )
    const blob = new Blob([[head.join(","), ...lines].join("\n")], { type: "text/csv" })
    const a = document.createElement("a")
    a.href = URL.createObjectURL(blob)
    a.download = "vela-demo-revenue.csv"
    a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <div className="space-y-6">
      <p className="rounded-2xl bg-yellow-50 p-4 text-sm text-yellow-900 ring-1 ring-yellow-200">
        <strong>Modelled demo numbers</strong>, built from the plan prices and per-click rates in <code>lib/promo.ts</code>. They show how the business
        model works, not money received. The plans and campaigns listed under “What stores bought” are real choices made in the store workspaces and
        saved in the database.
      </p>

      <section aria-label="Key numbers" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Kpi label="Monthly revenue" value={eur0(mrr)} hint={`${growth >= 0 ? "▲" : "▼"} ${Math.abs(growth).toFixed(1)}% vs last month`} accent />
        <Kpi label="Advertising" value={eur0(adRevenue)} hint={`${mrr ? ((adRevenue / mrr) * 100).toFixed(0) : 0}% of revenue`} />
        <Kpi label="Paying stores" value={`${paying} of ${DEMO_PARTNERS.length}`} hint={`${Math.round((paying / DEMO_PARTNERS.length) * 100)}% on a paid plan`} />
        <Kpi label="Run rate (yearly)" value={eur0(mrr * 12)} hint="Monthly revenue × 12" />
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Card>
          <CardHeader className="flex flex-row items-start justify-between space-y-0">
            <div>
              <CardTitle>Revenue by source</CardTitle>
              <CardDescription>Last 6 months</CardDescription>
            </div>
            <DemoBadge />
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full" role="img" aria-label="Stacked bars of monthly revenue by source">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={model.byMonth} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                  <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11 }} width={52} tickFormatter={(v) => eur0(Number(v))} />
                  <Tooltip formatter={(v, name) => [eur(Number(v)), String(name)]} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  {REVENUE_SOURCES.map((s) => (
                    <Bar key={s.key} dataKey={s.key} name={s.label} stackId="rev" fill={s.color} radius={s.key === "banner" ? [6, 6, 0, 0] : 0} />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>This month’s mix</CardTitle>
            <CardDescription>Where the money comes from</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {REVENUE_SOURCES.map((s) => {
              const v = model.last[s.key as RevenueSource]
              return (
                <div key={s.key}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="font-medium">{s.label}</span>
                    <span className="tabular-nums">
                      <strong>{eur0(v)}</strong> <span className="text-xs text-muted-foreground">{mrr ? ((v / mrr) * 100).toFixed(0) : 0}%</span>
                    </span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-gray-200">
                    <div className="h-full rounded-full" style={{ width: `${mrr ? (v / mrr) * 100 : 0}%`, backgroundColor: s.color }} />
                  </div>
                </div>
              )
            })}
            <p className="border-t pt-3 text-xs text-muted-foreground">
              In this model a recipe slot click costs more than a search click, because the shopper already has a recipe and needs the ingredient.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-start justify-between space-y-0">
          <div>
            <CardTitle>Revenue by store</CardTitle>
            <CardDescription>Current month, highest first</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <DemoBadge />
            <Button variant="outline" size="sm" onClick={exportCsv}>
              <Download className="mr-2 h-4 w-4" aria-hidden="true" />
              Export CSV
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[44rem] text-sm">
              <thead>
                <tr className="border-y bg-muted/40 text-left">
                  <th scope="col" className="p-3 pl-6 font-medium">Store</th>
                  <th scope="col" className="p-3 font-medium">Plan</th>
                  {REVENUE_SOURCES.map((s) => (
                    <th key={s.key} scope="col" className="p-3 text-right font-medium">{s.label}</th>
                  ))}
                  <th scope="col" className="p-3 text-right font-medium">Month</th>
                  <th scope="col" className="p-3 pr-6 text-right font-medium">Share</th>
                </tr>
              </thead>
              <tbody>
                {model.stores.map(({ partner, m, monthTotal }) => (
                  <tr key={partner.store} className="border-b last:border-0">
                    <th scope="row" className="p-3 pl-6 text-left font-semibold">{partner.store}</th>
                    <td className="p-3">
                      <Badge className={planBadge(partner.plan)}>{PLANS.find((p) => p.id === partner.plan)!.name}</Badge>
                    </td>
                    <td className="p-3 text-right tabular-nums">{m.subscription ? eur0(m.subscription) : "—"}</td>
                    <td className="p-3 text-right tabular-nums">{m.search ? eur0(m.search) : "—"}</td>
                    <td className="p-3 text-right tabular-nums">{m.recipe ? eur0(m.recipe) : "—"}</td>
                    <td className="p-3 text-right tabular-nums">{m.banner ? eur0(m.banner) : "—"}</td>
                    <td className="p-3 text-right font-bold tabular-nums">{eur0(monthTotal)}</td>
                    <td className="p-3 pr-6 text-right tabular-nums text-muted-foreground">{mrr ? ((monthTotal / mrr) * 100).toFixed(0) : 0}%</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-muted/40 font-bold">
                  <th scope="row" className="p-3 pl-6 text-left">Total</th>
                  <td />
                  {REVENUE_SOURCES.map((s) => (
                    <td key={s.key} className="p-3 text-right tabular-nums">{eur0(model.last[s.key as RevenueSource])}</td>
                  ))}
                  <td className="p-3 text-right tabular-nums">{eur0(mrr)}</td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>What stores bought: campaigns</CardTitle>
            <CardDescription>Every campaign, newest first. Counters grow when shoppers click sponsored results.</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[34rem] text-sm">
                <thead>
                  <tr className="border-y bg-muted/40 text-left">
                    <th scope="col" className="p-3 pl-6 font-medium">Store</th>
                    <th scope="col" className="p-3 font-medium">Placement</th>
                    <th scope="col" className="p-3 text-right font-medium">Clicks</th>
                    <th scope="col" className="p-3 pr-6 text-right font-medium">Spent / budget</th>
                  </tr>
                </thead>
                <tbody>
                  {campaigns.map((c) => (
                    <tr key={c.id} className="border-b last:border-0">
                      <th scope="row" className="p-3 pl-6 text-left font-semibold">
                        {c.store}
                        <span className="block text-xs font-normal capitalize text-muted-foreground">{c.productQuery}</span>
                      </th>
                      <td className="p-3">
                        {placementById(c.placement).label}
                        {c.demo ? <span className="ml-2"><DemoBadge label="Demo" /></span> : <Badge className="ml-2 bg-green-100 text-green-800 hover:bg-green-100">New</Badge>}
                      </td>
                      <td className="p-3 text-right tabular-nums">{c.clicks.toLocaleString("en")}</td>
                      <td className="p-3 pr-6 text-right tabular-nums">
                        {eur(c.spent)} <span className="text-muted-foreground">/ {eur0(c.budget)}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>What stores bought: plans</CardTitle>
            <CardDescription>Plan changes made in store workspaces</CardDescription>
          </CardHeader>
          <CardContent>
            {purchases.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No plan changes yet. Sign in as a store, open Promote, and pick a plan to see it appear here (demo, no payment is taken).
              </p>
            ) : (
              <ul className="divide-y rounded-xl border text-sm">
                {purchases.slice(0, 12).map((p) => (
                  <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 p-3">
                    <span>
                      <strong>{p.store}</strong> chose <Badge className={planBadge(p.plan)}>{PLANS.find((x) => x.id === p.plan)!.name}</Badge>
                    </span>
                    <span className="tabular-nums text-muted-foreground">
                      {p.price ? `${eur0(p.price)}/mo` : "Free"} · {new Date(p.at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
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
