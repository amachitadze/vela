"use client"

import { useMemo, useState } from "react"
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"

import { AVG_BASKET_EUR, PLACEMENTS, PLANS, PURCHASE_RATE, forecastBilled, planAtLeast, type Billing, type PlanId } from "@/lib/promo"
import { SPAIN, type Lang } from "@/lib/platform-content"

const T = {
  badge: { ka: "საილუსტრაციო მოდელი — არა გაზომილი შედეგი", en: "Illustrative model — not a measured result" },
  storeTitle: { ka: "რას მივიღებთ მაღაზიისთვის (ერთი თვე)", en: "What a store gets (one month)" },
  presets: { ka: "სცენარი", en: "Scenario" },
  small: { ka: "პატარა პარტნიორი", en: "Small partner" },
  regional: { ka: "რეგიონული ქსელი", en: "Regional chain" },
  national: { ka: "დიდი მარკეტი", en: "Large market" },
  plan: { ka: "გეგმა", en: "Plan" },
  billing: { ka: "იხდის", en: "Pays for" },
  views: { ka: "1000 ნახვაზე", en: "per 1,000 views" },
  clicks: { ka: "კლიკზე", en: "per click" },
  budget: { ka: "თვიური სარეკლამო ბიუჯეტი", en: "Monthly ad budget" },
  assump: { ka: "დაშვებები (შეცვალე შენით)", en: "Assumptions (change them)" },
  purchase: { ka: "სიაში დამატებიდან რეალურ ყიდვამდე", en: "List addition → actual purchase" },
  basket: { ka: "საშუალო კალათა", en: "Average basket" },
  margin: { ka: "მაღაზიის მარჟა კალათაზე", en: "Store margin on a basket" },
  placements: { ka: "გეგმით ხელმისაწვდომი ადგილები", en: "Placements the plan unlocks" },
  split: { ka: "ბიუჯეტი თანაბრად ნაწილდება ამ ადგილებზე", en: "Budget is split evenly across these placements" },
  shown: { ka: "ნახვა", en: "Views" },
  clicksOut: { ka: "კლიკი", en: "Clicks" },
  adds: { ka: "სიაში დამატება", en: "List additions" },
  baskets: { ka: "სავარაუდო კალათა", en: "Estimated baskets" },
  sales: { ka: "სავარაუდო გაყიდვა", en: "Estimated sales" },
  cost: { ka: "ჯამური ხარჯი (გეგმა + რეკლამა)", en: "Total cost (plan + ads)" },
  perBasket: { ka: "ხარჯი ერთ კალათაზე", en: "Cost per basket" },
  roas: { ka: "გაყიდვა / ხარჯი", en: "Sales / cost" },
  net: { ka: "მარჟა გამოკლებული ხარჯი", en: "Margin minus cost" },
  capped: { ka: "ბიუჯეტის ნაწილი ვერ დაიხარჯა: ადგილების აუდიტორია (დემო დაშვება) ამოიწურა.", en: "Part of the budget cannot be spent: the placements' audience (a demo assumption) runs out." },
  velaTitle: { ka: "რას მიიღებს Vela (თვიური შემოსავალი)", en: "What Vela earns (monthly revenue)" },
  growthStores: { ka: "მაღაზია Growth გეგმაზე", en: "Stores on Growth" },
  premiumStores: { ka: "მაღაზია Premium გეგმაზე", en: "Stores on Premium" },
  adPerStore: { ka: "საშუალო სარეკლამო ბიუჯეტი მაღაზიაზე", en: "Average ad budget per store" },
  runCost: { ka: "Vela-ს თვიური ხარჯი (მაგალითი, ჩაწერე შენი)", en: "Vela's monthly cost (example, enter yours)" },
  mrr: { ka: "თვიური შემოსავალი", en: "Monthly revenue" },
  arr: { ka: "წლიური (×12)", en: "Yearly (×12)" },
  fromPlans: { ka: "გეგმებიდან", en: "From plans" },
  fromAds: { ka: "რეკლამიდან", en: "From ads" },
  breakeven: { ka: "მაღაზია, რომელიც ხარჯს ფარავს", en: "Paying stores needed to cover cost" },
  noPaying: { ka: "ჯერ არ არის ფასიანი მაღაზია", en: "No paying stores yet" },
  velaNote: { ka: "გეგმის ფასები და რეკლამის ფასები პლატფორმის დემო-ჰიპოთეზაა და მაღაზიებთან არ გადაუმოწმებიათ.", en: "Plan and ad prices are the platform's demo hypothesis and have not been checked with stores." },
  chart: { ka: "ესპანეთის სუპერმარკეტების წილი ბრუნვაში, %", en: "Spanish supermarket share of sales, %" },
  chartNote: { ka: "Worldpanel/Kantar-ის შეფასებები (Q1 2026); წყაროები მეთოდოლოგიით განსხვავდება. ხუთი ქსელი ≈ ბრუნვის ნახევარი.", en: "Worldpanel/Kantar estimates (Q1 2026); sources differ by method. The five chains ≈ half of sales." },
} as const

const t = (k: keyof typeof T, lang: Lang) => T[k][lang]
const eur = (n: number) => `€${Math.round(n).toLocaleString("en")}`
const eur2 = (n: number) => `€${n.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
const num = (n: number) => Math.round(n).toLocaleString("en")

const PRESETS: Record<string, { plan: PlanId; budget: number; billing: Billing }> = {
  small: { plan: "basic", budget: 150, billing: "cpm" },
  regional: { plan: "growth", budget: 800, billing: "cpm" },
  national: { plan: "premium", budget: 4000, billing: "cpm" },
}

function Range({ id, label, value, min, max, step, onChange, show }: { id: string; label: string; value: number; min: number; max: number; step: number; onChange: (n: number) => void; show: string }) {
  return (
    <div className="grid gap-1">
      <label htmlFor={id} className="flex justify-between text-sm font-medium">
        <span>{label}</span>
        <span className="font-bold text-green-800">{show}</span>
      </label>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="h-2 w-full cursor-pointer accent-green-600" />
    </div>
  )
}

function Out({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`rounded-xl p-3 ring-1 ${strong ? "bg-green-50 ring-green-200" : "bg-white ring-border"}`}>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={`tabular-nums ${strong ? "text-xl font-bold text-green-800" : "text-lg font-semibold"}`}>{value}</p>
    </div>
  )
}

/** What one store gets from a plan and an ad budget, using the platform's demo benchmarks. */
export function StoreCalculator({ lang }: { lang: Lang }) {
  const [preset, setPreset] = useState("small")
  const [plan, setPlan] = useState<PlanId>("basic")
  const [billing, setBilling] = useState<Billing>("cpm")
  const [budget, setBudget] = useState(150)
  const [purchase, setPurchase] = useState(PURCHASE_RATE * 100)
  const [basket, setBasket] = useState(AVG_BASKET_EUR)
  const [margin, setMargin] = useState(20)

  const apply = (k: string) => {
    setPreset(k)
    setPlan(PRESETS[k].plan)
    setBudget(PRESETS[k].budget)
    setBilling(PRESETS[k].billing)
  }

  const r = useMemo(() => {
    const allowed = PLACEMENTS.filter((p) => planAtLeast(plan, p.minPlan))
    const each = budget / allowed.length
    const f = allowed.map((p) => forecastBilled(p.id, each, 30, billing))
    const sum = (k: "impressions" | "clicks" | "cartAdds" | "spend") => f.reduce((a, x) => a + x[k], 0)
    const planFee = PLANS.find((p) => p.id === plan)!.price
    const spend = sum("spend")
    const cost = planFee + spend
    const baskets = sum("cartAdds") * (purchase / 100)
    const sales = baskets * basket
    return {
      allowed, impressions: sum("impressions"), clicks: sum("clicks"), adds: sum("cartAdds"), spend, cost, baskets, sales,
      perBasket: baskets ? cost / baskets : 0, roas: cost ? sales / cost : 0, net: sales * (margin / 100) - cost,
      capped: f.some((x) => x.capped),
    }
  }, [plan, billing, budget, purchase, basket, margin])

  return (
    <div className="rounded-3xl border bg-white p-4 shadow-soft sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xl font-bold">{t("storeTitle", lang)}</h3>
        <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-semibold text-yellow-900 ring-1 ring-yellow-300">{t("badge", lang)}</span>
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div className="space-y-4">
          <div role="group" aria-label={t("presets", lang)} className="flex flex-wrap gap-2">
            {(["small", "regional", "national"] as const).map((k) => (
              <button key={k} aria-pressed={preset === k} onClick={() => apply(k)} className={`rounded-full px-4 py-2 text-sm font-semibold ring-1 transition-colors focus-visible:outline-none focus-visible:ring-2 ${preset === k ? "bg-green-600 text-white ring-green-600" : "bg-white ring-border hover:bg-green-50"}`}>
                {t(k, lang)}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="grid gap-1 text-sm font-medium">
              {t("plan", lang)}
              <select value={plan} onChange={(e) => { setPlan(e.target.value as PlanId); setPreset("") }} className="h-10 rounded-md border bg-white px-2">
                {PLANS.map((p) => (<option key={p.id} value={p.id}>{p.name} — {p.price === 0 ? "€0" : `€${p.price}/mo`}</option>))}
              </select>
            </label>
            <label className="grid gap-1 text-sm font-medium">
              {t("billing", lang)}
              <select value={billing} onChange={(e) => setBilling(e.target.value as Billing)} className="h-10 rounded-md border bg-white px-2">
                <option value="cpm">{t("views", lang)}</option>
                <option value="cpc">{t("clicks", lang)}</option>
              </select>
            </label>
          </div>
          <Range id="c-budget" label={t("budget", lang)} value={budget} min={50} max={6000} step={50} onChange={(n) => { setBudget(n); setPreset("") }} show={eur(budget)} />
          <p className="text-xs text-muted-foreground">
            {t("placements", lang)}: {r.allowed.map((p) => p.label).join(", ")}. {t("split", lang)}.
          </p>
          <details className="rounded-xl border p-3">
            <summary className="cursor-pointer text-sm font-semibold">{t("assump", lang)}</summary>
            <div className="mt-3 space-y-3">
              <Range id="c-purchase" label={t("purchase", lang)} value={purchase} min={5} max={80} step={1} onChange={setPurchase} show={`${purchase}%`} />
              <Range id="c-basket" label={t("basket", lang)} value={basket} min={5} max={80} step={1} onChange={setBasket} show={eur(basket)} />
              <Range id="c-margin" label={t("margin", lang)} value={margin} min={1} max={40} step={1} onChange={setMargin} show={`${margin}%`} />
            </div>
          </details>
        </div>
        <div className="space-y-3" aria-live="polite">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Out label={t("shown", lang)} value={num(r.impressions)} />
            <Out label={t("clicksOut", lang)} value={num(r.clicks)} />
            <Out label={t("adds", lang)} value={num(r.adds)} />
            <Out label={t("baskets", lang)} value={num(r.baskets)} />
            <Out label={t("sales", lang)} value={eur(r.sales)} strong />
            <Out label={t("cost", lang)} value={eur(r.cost)} />
            <Out label={t("perBasket", lang)} value={r.baskets ? eur2(r.perBasket) : "—"} />
            <Out label={t("roas", lang)} value={r.cost ? `${r.roas.toFixed(1)}×` : "—"} />
            <Out label={t("net", lang)} value={`${r.net < 0 ? "−" : ""}${eur(Math.abs(r.net))}`} strong />
          </div>
          {r.capped && <p className="rounded-xl bg-yellow-50 p-3 text-xs text-yellow-900 ring-1 ring-yellow-200">{t("capped", lang)}</p>}
        </div>
      </div>
    </div>
  )
}

/** What Vela itself earns from a given number of paying stores. */
export function VelaCalculator({ lang }: { lang: Lang }) {
  const [growth, setGrowth] = useState(20)
  const [premium, setPremium] = useState(5)
  const [ad, setAd] = useState(150)
  const [cost, setCost] = useState(3000)

  const paying = growth + premium
  const fromPlans = growth * PLANS[1].price + premium * PLANS[2].price
  const fromAds = paying * ad
  const mrr = fromPlans + fromAds
  const perStore = paying ? mrr / paying : 0
  const breakeven = perStore ? Math.ceil(cost / perStore) : 0

  return (
    <div className="rounded-3xl border bg-white p-4 shadow-soft sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xl font-bold">{t("velaTitle", lang)}</h3>
        <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-semibold text-yellow-900 ring-1 ring-yellow-300">{t("badge", lang)}</span>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <Range id="v-growth" label={`${t("growthStores", lang)} (€${PLANS[1].price})`} value={growth} min={0} max={300} step={1} onChange={setGrowth} show={String(growth)} />
          <Range id="v-premium" label={`${t("premiumStores", lang)} (€${PLANS[2].price})`} value={premium} min={0} max={100} step={1} onChange={setPremium} show={String(premium)} />
          <Range id="v-ad" label={t("adPerStore", lang)} value={ad} min={0} max={2000} step={10} onChange={setAd} show={eur(ad)} />
          <Range id="v-cost" label={t("runCost", lang)} value={cost} min={0} max={50000} step={500} onChange={setCost} show={eur(cost)} />
          <p className="text-xs text-muted-foreground">{t("velaNote", lang)}</p>
        </div>
        <div className="grid grid-cols-2 gap-3 self-start" aria-live="polite">
          <Out label={t("mrr", lang)} value={eur(mrr)} strong />
          <Out label={t("arr", lang)} value={eur(mrr * 12)} />
          <Out label={t("fromPlans", lang)} value={eur(fromPlans)} />
          <Out label={t("fromAds", lang)} value={eur(fromAds)} />
          <div className="col-span-2">
            <Out label={t("breakeven", lang)} value={paying ? String(breakeven) : t("noPaying", lang)} />
          </div>
        </div>
      </div>
    </div>
  )
}

export function MarketChart({ lang }: { lang: Lang }) {
  return (
    <div className="rounded-3xl border bg-white p-4 shadow-soft sm:p-6">
      <h3 className="mb-3 text-lg font-bold">{t("chart", lang)}</h3>
      <div className="h-64 w-full" role="img" aria-label={`${t("chart", lang)}: ${SPAIN.chains.map((c) => `${c.name} ${c.share}%`).join(", ")}`}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={SPAIN.chains} layout="vertical" margin={{ top: 4, right: 24, left: 8, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e5e7eb" />
            <XAxis type="number" tick={{ fontSize: 11 }} unit="%" domain={[0, 30]} />
            <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} width={84} />
            <Tooltip formatter={(v) => [`${v}%`, ""]} />
            <Bar dataKey="share" radius={[0, 8, 8, 0]}>
              {SPAIN.chains.map((c, i) => (<Cell key={c.name} fill={i === 0 ? "#166534" : "#16a34a"} />))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">{t("chartNote", lang)}</p>
    </div>
  )
}

