"use client"

import Link from "next/link"
import { useMemo } from "react"
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { Download, ShieldAlert } from "lucide-react"

import ProtectedRoute from "@/components/protected-route"
import DemoBadge from "@/components/demo-badge"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useAuthStore } from "@/lib/auth-store"
import { DEMO_PARTNERS, PLANS, partnerRevenue } from "@/lib/promo"
import { usePromoStore } from "@/lib/promo-store"

const eur = (n: number) => `€${n.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
const eur0 = (n: number) => `€${Math.round(n).toLocaleString("en")}`

const SOURCES = [
  { key: "subscription", label: "Plans", color: "#15803d" },
  { key: "search", label: "Sponsored search", color: "#ca8a04" },
  { key: "recipe", label: "Recipe slots", color: "#2563eb" },
  { key: "banner", label: "Homepage banner", color: "#9333ea" },
] as const

type SourceKey = (typeof SOURCES)[number]["key"]

export default function AdminRevenuePage() {
  const user = useAuthStore((s) => s.user)
  const isAdmin = user?.role === "admin" || user?.serverRole === "super_admin"
  const liveCampaigns = usePromoStore((s) => s.campaigns)

  const model = useMemo(() => {
    const per = DEMO_PARTNERS.map((p) => ({ partner: p, months: partnerRevenue(p) }))
    const monthNames = per[0].months.map((m) => m.month)
    const byMonth = monthNames.map((month, i) => {
      const row: Record<string, number | string> = { month, subscription: 0, search: 0, recipe: 0, banner: 0 }
      per.forEach(({ months }) => SOURCES.forEach(({ key }) => (row[key] = (row[key] as number) + months[i][key])))
      row.total = SOURCES.reduce((a, { key }) => a + (row[key] as number), 0)
      return row
    })
    const last = byMonth[byMonth.length - 1]
    const prev = byMonth[byMonth.length - 2]
    const stores = per
      .map(({ partner, months }) => {
        const m = months[months.length - 1]
        const monthTotal = m.subscription + m.search + m.recipe + m.banner
        const sixTotal = months.reduce((a, r) => a + r.subscription + r.search + r.recipe + r.banner, 0)
        return { partner, m, monthTotal, sixTotal }
      })
      .sort((a, b) => b.monthTotal - a.monthTotal)
    return { byMonth, last, prev, stores }
  }, [])

  const mrr = model.last.total as number
  const prevMrr = model.prev.total as number
  const growth = prevMrr ? ((mrr - prevMrr) / prevMrr) * 100 : 0
  const adRevenue = (model.last.search as number) + (model.last.recipe as number) + (model.last.banner as number)
  const paying = DEMO_PARTNERS.filter((p) => p.plan !== "basic").length
  const live = liveCampaigns.filter((c) => !c.demo)
  const liveSpend = live.reduce((a, c) => a + c.spent, 0)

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
    <ProtectedRoute>
      <div className="container mx-auto px-4 py-6 sm:py-8">
        <header className="mb-6 overflow-hidden rounded-3xl bg-gradient-to-br from-green-950 via-green-900 to-green-700 p-5 text-white sm:p-7">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">Admin workspace</span>
            <DemoBadge />
          </div>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">Revenue</h1>
              <p className="mt-1 max-w-2xl text-sm text-green-100/90 sm:text-base">
                What stores pay to be on Vela: plans plus pay-per-click promotion, by store and by source.
              </p>
            </div>
            <Button variant="secondary" onClick={exportCsv} disabled={!isAdmin}>
              <Download className="mr-2 h-4 w-4" aria-hidden="true" />
              Export CSV
            </Button>
          </div>
        </header>

        {!isAdmin ? (
          <div className="rounded-3xl border bg-white p-8 text-center">
            <ShieldAlert className="mx-auto mb-3 h-10 w-10 text-yellow-600" aria-hidden="true" />
            <h2 className="mb-1 text-xl font-bold">Administrators only</h2>
            <p className="text-muted-foreground">Revenue figures are visible to the Vela admin account.</p>
          </div>
        ) : (
          <>
            <p className="mb-6 rounded-2xl bg-yellow-50 p-4 text-sm text-yellow-900 ring-1 ring-yellow-200">
              <strong>These are modelled demo numbers</strong>, built from the plan prices and per-click rates in <code>lib/promo.ts</code>. They show how the
              business model works, not money received. Replace with billing data before presenting as results.
            </p>

            <section aria-label="Key numbers" className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
              <Kpi label="Monthly revenue" value={eur0(mrr)} hint={`${growth >= 0 ? "▲" : "▼"} ${Math.abs(growth).toFixed(1)}% vs last month`} accent />
              <Kpi label="Advertising" value={eur0(adRevenue)} hint={`${((adRevenue / mrr) * 100).toFixed(0)}% of revenue`} />
              <Kpi label="Paying partners" value={`${paying} of ${DEMO_PARTNERS.length}`} hint={`${Math.round((paying / DEMO_PARTNERS.length) * 100)}% on a paid plan`} />
              <Kpi label="Run rate (yearly)" value={eur0(mrr * 12)} hint="Monthly revenue × 12" />
            </section>

            <div className="mb-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
              <Card>
                <CardHeader>
                  <CardTitle>Revenue by source</CardTitle>
                  <CardDescription>Last 6 months</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-72 w-full" role="img" aria-label="Stacked bars of monthly revenue by source">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={model.byMonth} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                        <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                        <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11 }} width={52} tickFormatter={(v) => eur0(v as number)} />
                        <Tooltip formatter={(v, name) => [eur(Number(v)), String(name)]} />
                        <Legend wrapperStyle={{ fontSize: 12 }} />
                        {SOURCES.map((s) => (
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
                  {SOURCES.map((s) => {
                    const v = model.last[s.key as SourceKey] as number
                    return (
                      <div key={s.key}>
                        <div className="mb-1 flex justify-between text-sm">
                          <span className="font-medium">{s.label}</span>
                          <span className="tabular-nums">
                            <strong>{eur0(v)}</strong> <span className="text-xs text-muted-foreground">{((v / mrr) * 100).toFixed(0)}%</span>
                          </span>
                        </div>
                        <div className="h-2.5 overflow-hidden rounded-full bg-gray-200">
                          <div className="h-full rounded-full" style={{ width: `${(v / mrr) * 100}%`, backgroundColor: s.color }} />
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

            <Card className="mb-6">
              <CardHeader>
                <CardTitle>What each store bought</CardTitle>
                <CardDescription>Current month, highest first</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[44rem] text-sm">
                    <thead>
                      <tr className="border-y bg-muted/40 text-left">
                        <th scope="col" className="p-3 pl-6 font-medium">Store</th>
                        <th scope="col" className="p-3 font-medium">Plan</th>
                        {SOURCES.map((s) => (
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
                            <Badge
                              className={
                                partner.plan === "premium"
                                  ? "bg-purple-100 text-purple-800 hover:bg-purple-100"
                                  : partner.plan === "growth"
                                    ? "bg-green-100 text-green-800 hover:bg-green-100"
                                    : "bg-gray-100 text-gray-700 hover:bg-gray-100"
                              }
                            >
                              {PLANS.find((p) => p.id === partner.plan)!.name}
                            </Badge>
                          </td>
                          <td className="p-3 text-right tabular-nums">{m.subscription ? eur0(m.subscription) : "—"}</td>
                          <td className="p-3 text-right tabular-nums">{m.search ? eur0(m.search) : "—"}</td>
                          <td className="p-3 text-right tabular-nums">{m.recipe ? eur0(m.recipe) : "—"}</td>
                          <td className="p-3 text-right tabular-nums">{m.banner ? eur0(m.banner) : "—"}</td>
                          <td className="p-3 text-right font-bold tabular-nums">{eur0(monthTotal)}</td>
                          <td className="p-3 pr-6 text-right tabular-nums text-muted-foreground">{((monthTotal / mrr) * 100).toFixed(0)}%</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="bg-muted/40 font-bold">
                        <th scope="row" className="p-3 pl-6 text-left">Total</th>
                        <td />
                        {SOURCES.map((s) => (
                          <td key={s.key} className="p-3 text-right tabular-nums">{eur0(model.last[s.key as SourceKey] as number)}</td>
                        ))}
                        <td className="p-3 text-right tabular-nums">{eur0(mrr)}</td>
                        <td />
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Live campaigns in this demo</CardTitle>
                <CardDescription>Campaigns created and clicked in this browser. Real counters, demo money.</CardDescription>
              </CardHeader>
              <CardContent>
                {live.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    None yet. Open <Link href="/partner/promote" className="font-semibold text-primary underline">Partner → Promote</Link>, launch a campaign, then click its sponsored result in search to see spend appear here.
                  </p>
                ) : (
                  <div className="space-y-2">
                    <p className="text-sm">
                      {live.length} campaign{live.length === 1 ? "" : "s"} · <strong>{eur(liveSpend)}</strong> spent by clicks
                    </p>
                    <ul className="divide-y rounded-xl border text-sm">
                      {live.map((c) => (
                        <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 p-3">
                          <span>
                            <strong>{c.store}</strong> · <span className="capitalize">{c.productQuery}</span>
                          </span>
                          <span className="tabular-nums text-muted-foreground">
                            {c.clicks} clicks · {eur(c.spent)} of {eur(c.budget)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </ProtectedRoute>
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
