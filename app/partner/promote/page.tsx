"use client"

import { useMemo, useState } from "react"
import { AlertTriangle, Check, FlaskConical, Lock, Pause, Play, Rocket, Sparkles, Tag } from "lucide-react"

import ProtectedRoute from "@/components/protected-route"
import PromoShell from "@/components/partner/promo-shell"
import DemoBadge from "@/components/demo-badge"
import { useCatalog } from "@/components/catalog-provider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/components/ui/use-toast"
import { PLACEMENTS, PLANS, forecastBilled, placementById, planAtLeast, type Billing, type PlacementId } from "@/lib/promo"
import { planOf, usePromoStore } from "@/lib/promo-store"
import { useWorkspace } from "@/hooks/use-workspace"

const eur = (n: number) => `€${n.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
const num = (n: number) => n.toLocaleString("en")

export default function PromotePage() {
  const { toast } = useToast()
  const { products } = useCatalog()
  const { store } = useWorkspace()
  const plans = usePromoStore((s) => s.plans)
  const setPlan = usePromoStore((s) => s.setPlan)
  const campaigns = usePromoStore((s) => s.campaigns)
  const addCampaign = usePromoStore((s) => s.addCampaign)
  const setStatus = usePromoStore((s) => s.setStatus)
  const offers = usePromoStore((s) => s.offers)
  const startOffer = usePromoStore((s) => s.startOffer)
  const endOffer = usePromoStore((s) => s.endOffer)
  const simulate = usePromoStore((s) => s.simulate)
  const [offerProductId, setOfferProductId] = useState("")
  const [percent, setPercent] = useState(15)
  const [offerDays, setOfferDays] = useState(3)
  const [visitors, setVisitors] = useState(100)
  const [busy, setBusy] = useState(false)

  const plan = planOf(plans, store)
  const [placement, setPlacement] = useState<PlacementId>("search_top")
  const [productId, setProductId] = useState<string>("")
  const [offer, setOffer] = useState("")
  const [budget, setBudget] = useState(150)
  const [days, setDays] = useState(14)
  const [billing, setBilling] = useState<Billing>("cpm")

  const options = useMemo(() => {
    const own = products.filter((p) => p.prices.some((x) => x.store === store))
    return own.length ? own : products
  }, [products, store])

  const priced = useMemo(() => options.filter((p) => p.prices.some((x) => x.store === store && x.price > 0)), [options, store])
  const offerProduct = priced.find((p) => p.id === offerProductId) ?? priced[0]
  const myOffers = offers.filter((o) => o.store === store)
  const chosen = options.find((p) => p.id === productId) ?? options[0]
  const place = placementById(placement)
  const locked = !planAtLeast(plan, place.minPlan)
  const f = forecastBilled(placement, budget, days, billing)
  const mine = campaigns.filter((c) => c.store === store)

  const failed = (r: { reason?: string }) => {
    const text =
      r.reason === "signin" ? "Sign in with a store account to save changes."
      : r.reason === "forbidden" ? "This account cannot change that store."
      : r.reason === "no_price" ? "This store has no price for that product yet. Add one in Products first."
      : r.reason === "already_active" ? "That product already has a running offer."
      : r.reason?.startsWith("plan_required") ? "Your plan does not include this placement."
      : "Something went wrong. Try again."
    toast({ title: "Not saved", description: text, variant: "destructive" })
  }

  const choosePlan = async (id: (typeof PLANS)[number]["id"]) => {
    const r = await setPlan(store, id)
    if (!r.ok) return failed(r)
    toast({ title: `${store} is now on ${PLANS.find((p) => p.id === id)!.name}`, description: "Demo only: no payment was taken." })
  }

  const runOffer = async () => {
    if (!offerProduct) return
    setBusy(true)
    const r = await startOffer(store, offerProduct.id, percent, offerDays)
    setBusy(false)
    if (!r.ok) return failed(r)
    toast({ title: "Offer is live", description: `${offerProduct.name} is ${percent}% off at ${store}. Shoppers see the new price when they compare.` })
  }

  const stopOffer = async (id: string) => {
    const r = await endOffer(id)
    if (!r.ok) return failed(r)
    toast({ title: "Offer ended", description: "The regular price is back." })
  }

  const runSimulation = async () => {
    setBusy(true)
    const r = await simulate(store, visitors)
    setBusy(false)
    if (!r.ok) return failed(r)
    toast({
      title: "Test traffic added",
      description: r.campaigns ? `${r.impressions} views, ${r.clicks} clicks and ${r.carts} list additions across ${r.campaigns} running campaign(s).` : "No running campaigns to send traffic to. Launch or resume one first.",
    })
  }

  const launch = async () => {
    if (!chosen) return
    if (locked) {
      toast({ title: "Upgrade needed", description: `${place.label} is available on the ${PLANS.find((p) => p.id === place.minPlan)!.name} plan.` })
      return
    }
    const r = await addCampaign({ store, placement, productId: chosen.id, productQuery: chosen.name, offerText: offer.trim(), budget, days, billing })
    if (!r.ok) return failed(r)
    toast({ title: "Campaign is live", description: "It now appears on the matching search and recipe pages." })
    setOffer("")
  }

  return (
    <ProtectedRoute>
      <PromoShell
        title="Promote your store"
        subtitle="Put your products in front of shoppers who are comparing prices or cooking a recipe right now, and pay only for real clicks."
      >
        {/* Plans */}
        <section aria-labelledby="plans-h" className="mb-10">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 id="plans-h" className="text-xl font-bold">
              Your plan
            </h2>
            <span className="text-xs text-muted-foreground">Illustrative prices, to be confirmed with pilot stores.</span>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {PLANS.map((p) => {
              const current = p.id === plan
              return (
                <Card
                  key={p.id}
                  className={`relative flex flex-col ${current ? "border-green-600 ring-2 ring-green-600/30" : ""} ${p.highlight && !current ? "border-yellow-300" : ""}`}
                >
                  {p.highlight && (
                    <span className="absolute -top-3 left-5 rounded-full bg-yellow-300 px-3 py-0.5 text-xs font-bold text-yellow-950">Most chosen</span>
                  )}
                  <CardHeader>
                    <CardTitle className="flex items-baseline justify-between">
                      <span>{p.name}</span>
                      <span className="text-2xl">
                        {p.price === 0 ? "Free" : `€${p.price}`}
                        {p.price > 0 && <span className="text-sm font-normal text-muted-foreground"> /mo</span>}
                      </span>
                    </CardTitle>
                    <CardDescription>{p.tagline}</CardDescription>
                  </CardHeader>
                  <CardContent className="flex flex-1 flex-col">
                    <ul className="mb-5 flex-1 space-y-2 text-sm">
                      {p.features.map((feat) => (
                        <li key={feat} className="flex gap-2">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-green-600" aria-hidden="true" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                    <Button variant={current ? "secondary" : "default"} disabled={current} onClick={() => choosePlan(p.id)} className="w-full">
                      {current ? "Current plan" : planAtLeast(plan, p.id) ? `Switch to ${p.name}` : `Upgrade to ${p.name}`}
                    </Button>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </section>

        {/* Campaign builder */}
        <section aria-labelledby="builder-h" className="mb-10 grid gap-6 lg:grid-cols-[1fr_22rem]">
          <Card>
            <CardHeader>
              <CardTitle id="builder-h" className="flex items-center gap-2">
                <Rocket className="h-5 w-5 text-green-600" aria-hidden="true" />
                New campaign
              </CardTitle>
              <CardDescription>Choose where to appear, what to promote and how much to spend.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <fieldset>
                <legend className="mb-2 text-sm font-semibold">1. Where should it appear?</legend>
                <div role="radiogroup" className="grid gap-3 sm:grid-cols-3">
                  {PLACEMENTS.map((p) => {
                    const isLocked = !planAtLeast(plan, p.minPlan)
                    const selected = placement === p.id
                    return (
                      <button
                        key={p.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setPlacement(p.id)}
                        className={`rounded-2xl border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                          selected ? "border-green-600 bg-green-50 ring-1 ring-green-600" : "bg-white hover:bg-muted/40"
                        }`}
                      >
                        <span className="flex items-start justify-between gap-2">
                          <span className="text-sm font-bold">{p.label}</span>
                          {isLocked && <Lock className="h-4 w-4 shrink-0 text-muted-foreground" aria-label={`Requires ${p.minPlan} plan`} />}
                        </span>
                        <span className="mt-1 block text-xs text-muted-foreground">{p.where}</span>
                        <span className="mt-2 block text-xs font-semibold text-green-800">{eur(p.cpm)} per 1,000 views</span>
                      </button>
                    )
                  })}
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{place.why}</p>
              </fieldset>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="promo-product">2. Product to promote</Label>
                  <Select value={chosen?.id ?? ""} onValueChange={setProductId}>
                    <SelectTrigger id="promo-product">
                      <SelectValue placeholder="Choose a product" />
                    </SelectTrigger>
                    <SelectContent className="max-h-72">
                      {options.map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="promo-offer">Offer line (optional)</Label>
                  <Input id="promo-offer" value={offer} maxLength={60} onChange={(e) => setOffer(e.target.value)} placeholder="e.g. Free pickup in 2 hours" />
                </div>
              </div>

              <fieldset>
                <legend className="mb-2 text-sm font-semibold">Pay for</legend>
                <div role="radiogroup" className="grid gap-3 sm:grid-cols-2">
                  {([
                    ["cpm", "Views", `You pay ${eur(place.cpm)} for every 1,000 times the ad is shown. Spend is counted live, view by view.`],
                    ["cpc", "Clicks", `You pay ${eur(place.cpc)} only when someone clicks. Views are free.`],
                  ] as const).map(([id, label, text]) => (
                    <button
                      key={id}
                      type="button"
                      role="radio"
                      aria-checked={billing === id}
                      onClick={() => setBilling(id)}
                      className={`rounded-2xl border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                        billing === id ? "border-green-600 bg-green-50 ring-1 ring-green-600" : "bg-white hover:bg-muted/40"
                      }`}
                    >
                      <span className="block text-sm font-bold">{label}</span>
                      <span className="mt-1 block text-xs text-muted-foreground">{text}</span>
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="promo-budget">
                    3. Budget: <span className="font-bold text-green-800">{eur(budget)}</span>
                  </Label>
                  <input
                    id="promo-budget"
                    type="range"
                    min={50}
                    max={1000}
                    step={10}
                    value={budget}
                    onChange={(e) => setBudget(Number(e.target.value))}
                    className="h-2 w-full cursor-pointer accent-green-600"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="promo-days">Duration</Label>
                  <Select value={String(days)} onValueChange={(v) => setDays(Number(v))}>
                    <SelectTrigger id="promo-days">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[7, 14, 30].map((d) => (
                        <SelectItem key={d} value={String(d)}>
                          {d} days
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Forecast */}
          <Card className="h-fit border-green-200 bg-green-50/60 lg:sticky lg:top-24">
            <CardHeader>
              <CardTitle className="flex items-center justify-between gap-2 text-lg">
                <span className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-green-600" aria-hidden="true" />
                  Forecast
                </span>
                <DemoBadge label="Estimate" />
              </CardTitle>
              <CardDescription>For {days} days, based on demo benchmarks.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div aria-label="Ad preview" className="rounded-2xl border border-yellow-300/70 bg-gradient-to-br from-yellow-50 to-white p-3">
                <span className="mb-2 inline-block rounded-full bg-yellow-200 px-2 py-0.5 text-[11px] font-bold text-yellow-950">Sponsored · {store}</span>
                <p className="truncate text-sm font-bold">{chosen?.name ?? "Choose a product"}</p>
                <p className="text-xs text-yellow-900">{offer.trim() || "Your offer line appears here"}</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Metric label="Shown" value={num(f.impressions)} />
                <Metric label="Clicks" value={num(f.clicks)} strong />
                <Metric label="Added to lists" value={num(f.cartAdds)} />
                <Metric label="Est. spend" value={eur(f.spend)} />
              </div>
              {f.capped && (
                <p className="flex gap-2 rounded-xl bg-yellow-100 p-3 text-xs text-yellow-900">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  This placement runs out of audience before your budget does. About {eur(f.spend)} will be spent.
                </p>
              )}
              <p className="text-xs text-muted-foreground">
                {billing === "cpm" ? `You pay ${eur(place.cpm)} per 1,000 views.` : `You pay ${eur(place.cpc)} per click.`} The campaign stops by itself when the budget is used.
              </p>
              {locked ? (
                <Button className="w-full" onClick={() => choosePlan(place.minPlan)}>
                  <Lock className="mr-2 h-4 w-4" aria-hidden="true" />
                  Upgrade to {PLANS.find((p) => p.id === place.minPlan)!.name} to use this
                </Button>
              ) : (
                <Button className="w-full" size="lg" onClick={launch} disabled={!chosen}>
                  <Rocket className="mr-2 h-4 w-4" aria-hidden="true" />
                  Launch campaign
                </Button>
              )}
            </CardContent>
          </Card>
        </section>

        {/* Offers */}
        <section aria-labelledby="offers-h" className="mb-10 grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle id="offers-h" className="flex items-center gap-2">
                <Tag className="h-5 w-5 text-green-600" aria-hidden="true" />
                Run a sale
              </CardTitle>
              <CardDescription>Cut the price of one product for a few days. The old price is shown crossed out and comes back by itself.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {priced.length === 0 ? (
                <p className="text-sm text-muted-foreground">{store} has no priced products yet. Add prices in Products first.</p>
              ) : (
                <>
                  <div className="grid gap-2">
                    <Label htmlFor="offer-product">Product</Label>
                    <Select value={offerProduct?.id ?? ""} onValueChange={setOfferProductId}>
                      <SelectTrigger id="offer-product"><SelectValue placeholder="Choose a product" /></SelectTrigger>
                      <SelectContent className="max-h-72">
                        {priced.map((p) => (
                          <SelectItem key={p.id} value={p.id}>
                            {p.name} · {eur(p.prices.find((x) => x.store === store)!.price)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="grid gap-2">
                      <Label htmlFor="offer-percent">Discount</Label>
                      <Select value={String(percent)} onValueChange={(v) => setPercent(Number(v))}>
                        <SelectTrigger id="offer-percent"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {[5, 10, 15, 20, 30, 50].map((d) => (<SelectItem key={d} value={String(d)}>{d}% off</SelectItem>))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="offer-days">Runs for</Label>
                      <Select value={String(offerDays)} onValueChange={(v) => setOfferDays(Number(v))}>
                        <SelectTrigger id="offer-days"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {[1, 3, 7, 14].map((d) => (<SelectItem key={d} value={String(d)}>{d} {d === 1 ? "day" : "days"}</SelectItem>))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  {offerProduct && (
                    <p className="text-sm text-muted-foreground">
                      New price:{" "}
                      <span className="font-bold text-green-800">
                        {eur(Math.round(offerProduct.prices.find((x) => x.store === store)!.price * (1 - percent / 100) * 100) / 100)}
                      </span>
                    </p>
                  )}
                  <Button onClick={runOffer} disabled={busy || !offerProduct} className="w-full">
                    <Tag className="mr-2 h-4 w-4" aria-hidden="true" />
                    Start sale
                  </Button>
                </>
              )}
              {myOffers.length > 0 && (
                <ul className="space-y-2 border-t pt-4">
                  {myOffers.map((o) => (
                    <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                      <span>
                        <span className="font-semibold">{o.productName}</span>
                        <span className="block text-xs text-muted-foreground">
                          {o.percent}% off · {eur(o.oldPrice)} → {eur(o.newPrice)} ·{" "}
                          {o.status === "active" ? `until ${o.endsAt.slice(0, 10)}` : "ended"}
                        </span>
                      </span>
                      {o.status === "active" ? (
                        <Button variant="outline" size="sm" onClick={() => stopOffer(o.id)}>End sale</Button>
                      ) : (
                        <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-700">Ended</span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card className="h-fit border-dashed">
            <CardHeader>
              <CardTitle className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2">
                  <FlaskConical className="h-5 w-5 text-green-600" aria-hidden="true" />
                  Test traffic
                </span>
                <DemoBadge label="Test tool" />
              </CardTitle>
              <CardDescription>
                Send pretend shoppers to your running campaigns to see spend, budget limits and statistics react. Every counted click is charged
                by the server at the placement price.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2">
                <Label htmlFor="sim-visitors">Shoppers per campaign</Label>
                <Select value={String(visitors)} onValueChange={(v) => setVisitors(Number(v))}>
                  <SelectTrigger id="sim-visitors"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {[25, 100, 250, 500].map((d) => (<SelectItem key={d} value={String(d)}>{d} shoppers</SelectItem>))}
                  </SelectContent>
                </Select>
              </div>
              <Button variant="secondary" onClick={runSimulation} disabled={busy} className="w-full">
                <FlaskConical className="mr-2 h-4 w-4" aria-hidden="true" />
                Simulate shoppers
              </Button>
              <p className="text-xs text-muted-foreground">
                Tip: a campaign stops by itself when its budget is used. Pause and resume it to test on and off.
              </p>
            </CardContent>
          </Card>
        </section>

        {/* Campaigns */}        <section aria-labelledby="campaigns-h">
          <h2 id="campaigns-h" className="mb-4 text-xl font-bold">
            Your campaigns
          </h2>
          {mine.length === 0 ? (
            <div className="rounded-3xl border border-dashed bg-white px-6 py-12 text-center text-muted-foreground">
              No campaigns yet. Launch your first one above.
            </div>
          ) : (
            <div className="space-y-3">
              {mine.map((c) => {
                const ctr = c.impressions ? (c.clicks / c.impressions) * 100 : 0
                const pct = Math.min(100, (c.spent / c.budget) * 100)
                return (
                  <Card key={c.id}>
                    <CardContent className="p-4 sm:p-5">
                      <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="font-bold capitalize">{c.productQuery}</p>
                          <p className="text-sm text-muted-foreground">
                            {placementById(c.placement).label} · {c.billing === "cpm" ? "pay per views" : "pay per click"} · {c.days} days · started {c.createdAt}
                            {c.demo && <span className="ml-2 align-middle"><DemoBadge label="Demo" /></span>}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                              c.status === "active" ? "bg-green-100 text-green-800" : c.status === "paused" ? "bg-yellow-100 text-yellow-900" : "bg-gray-100 text-gray-700"
                            }`}
                          >
                            {c.status === "active" ? "Active" : c.status === "paused" ? "Paused" : "Finished"}
                          </span>
                          {c.status !== "ended" && (
                            <Button variant="outline" size="sm" onClick={async () => { const r = await setStatus(c.id, c.status === "active" ? "paused" : "active"); if (!r.ok) failed(r) }}>
                              {c.status === "active" ? <Pause className="mr-1 h-4 w-4" aria-hidden="true" /> : <Play className="mr-1 h-4 w-4" aria-hidden="true" />}
                              {c.status === "active" ? "Pause" : "Resume"}
                            </Button>
                          )}
                        </div>
                      </div>
                      <div className="mb-1 flex justify-between text-xs text-muted-foreground">
                        <span>
                          {eur(c.spent)} of {eur(c.budget)}{c.impressions > 0 && c.spent > 0 ? ` · ${eur((c.spent / c.impressions) * 1000)} per 1,000 views` : ""}
                        </span>
                        <span>{Math.round(pct)}%</span>
                      </div>
                      <div className="mb-4 h-2 overflow-hidden rounded-full bg-gray-200" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} aria-label="Budget used">
                        <div className="h-full rounded-full bg-green-600" style={{ width: `${pct}%` }} />
                      </div>
                      <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                        <Stat label="Shown" value={num(c.impressions)} />
                        <Stat label="Clicks" value={num(c.clicks)} />
                        <Stat label="Click rate" value={`${ctr.toFixed(1)}%`} />
                        <Stat label="Added to lists" value={num(c.cartAdds)} />
                      </dl>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </section>
      </PromoShell>
    </ProtectedRoute>
  )
}

function Metric({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="rounded-xl bg-white p-3 ring-1 ring-green-100">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={`tabular-nums ${strong ? "text-xl font-bold text-green-800" : "text-lg font-semibold"}`}>{value}</p>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="font-semibold tabular-nums">{value}</dd>
    </div>
  )
}
