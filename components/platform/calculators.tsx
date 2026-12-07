"use client"

import { useMemo, useState } from "react"
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"

import { AVG_BASKET_EUR, PLACEMENTS, PLANS, PURCHASE_RATE, forecastBilled, planAtLeast, type Billing, type PlanId } from "@/lib/promo"
import { SPAIN, type Lang } from "@/lib/platform-content"

/** Copy written with the copywriter agent; layout follows the ux-ui-designer audit (2026-12-07). */
const T = {
  badge: { ka: "მაგალითი, არა რეალური შედეგი", en: "An example, not a real result" },
  storeTitle: { ka: "რას მიიღებს მაღაზია ერთ თვეში", en: "What a store gets in one month" },
  storeIntro: {
    ka: "ვითვლით, რამდენი ადამიანი ნახავს რეკლამას, რამდენი გადავა მასზე, რამდენი დაამატებს პროდუქტს სიაში და რამდენი რეალურად იყიდის. ბოლოს ვადარებთ გაყიდვას იმას, რაც მაღაზიამ დახარჯა.",
    en: "We estimate how many people see the ad, how many click it, how many add the product to a list and how many actually buy. Then we compare the sales with what the store spent.",
  },
  how: { ka: "როგორ გამოვიყენოთ", en: "How to use it" },
  howText: {
    ka: "აირჩიეთ ნიმუში ან თავად მიუთითეთ თანხა. ქვემოთ ციფრები მაშინვე შეიცვლება.",
    en: "Pick an example store or set the amount yourself. The numbers below change straight away.",
  },
  presets: { ka: "ნიმუში", en: "Example store" },
  small: { ka: "პატარა მაღაზია", en: "Small store" },
  regional: { ka: "რეგიონული ქსელი", en: "Regional chain" },
  national: { ka: "დიდი ქსელი", en: "Large chain" },
  budget: { ka: "რეკლამაზე რამდენს ხარჯავთ თვეში", en: "Ad spending per month" },
  budgetHint: { ka: "ამაზე მეტი არ დაიხარჯება", en: "Spending will not go above this" },
  basket: { ka: "ერთი ყიდვის საშუალო თანხა", en: "Average amount per purchase" },
  basketHint: { ka: "რამდენს ხარჯავს მყიდველი ერთ ვიზიტზე", en: "What a shopper spends on one visit" },
  margin: { ka: "რამდენი რჩება მაღაზიას ყიდვის თანხიდან", en: "How much of each purchase the store keeps" },
  marginHint: { ka: "გაყიდვის თანხას გამოკლებული პროდუქტის თვითღირებულება და სხვა ხარჯი, პროცენტად", en: "What remains of a sale after the cost of the goods and other costs, as a percentage" },
  more: { ka: "დამატებითი პარამეტრები", en: "More options" },
  plan: { ka: "გეგმა", en: "Plan" },
  planHint: { ka: "რაც მაღალია, მით მეტ ადგილას გამოჩნდება რეკლამა", en: "The higher the plan, the more places your ad can appear" },
  billing: { ka: "რისთვის იხდით", en: "What you pay for" },
  billingHint: { ka: "ან ნახვებისთვის, ან კლიკებისთვის", en: "Either for views or for clicks" },
  views: { ka: "ყოველ 1 000 ნახვაზე", en: "Every 1,000 views" },
  clicks: { ka: "ყოველ კლიკზე", en: "Every click" },
  purchase: { ka: "რამდენი დამატებული პროდუქტი ხდება რეალური ყიდვა", en: "How many added items end up bought" },
  purchaseHint: { ka: "ყველა, ვინც სიაში დაამატებს, არ იყიდის", en: "Not everyone who adds an item will buy it" },
  placements: { ka: "სად ჩანს რეკლამა", en: "Where the ad appears" },
  split: { ka: "თანხა ამ ადგილებზე თანაბრად იყოფა", en: "The budget is split equally between these places" },
  chain: { ka: "როგორ მიდის თანხა გაყიდვამდე", en: "From money to sales" },
  shown: { ka: "რამდენმა ნახა", en: "People who saw it" },
  clicksOut: { ka: "რამდენმა დააჭირა", en: "People who clicked" },
  adds: { ka: "რამდენმა დაამატა სიაში", en: "Added to a list" },
  baskets: { ka: "სავარაუდო ყიდვები", en: "Estimated purchases" },
  result: { ka: "შედეგი ერთი თვის განმავლობაში", en: "Result for one month" },
  sales: { ka: "სავარაუდო გაყიდვა", en: "Estimated sales" },
  cost: { ka: "სულ დახარჯული (გეგმა + რეკლამა)", en: "Total spent (plan + ads)" },
  net: { ka: "რჩება ხარჯის გამოკლების შემდეგ", en: "Left after costs" },
  netHint: { ka: "მაღაზიის მოგება გაყიდვიდან გამოკლებული რეკლამის ხარჯი. მინუსი ნიშნავს, რომ რეკლამამ მეტი დაჯდა, ვიდრე მოიტანა.", en: "The store's profit from the sales, minus the ad spending. A minus sign means the ad cost more than it brought in." },
  details: { ka: "დეტალები", en: "Details" },
  perBasket: { ka: "რა დაჯდა ერთი ყიდვა", en: "Cost of one purchase" },
  roas: { ka: "ყოველ €1 ხარჯზე გაყიდვა", en: "Sales for every €1 spent" },
  capped: { ka: "თანხის ნაწილი ვერ დაიხარჯა: ამ ადგილებზე საკმარისი ვიზიტორი არ არის (დემოს დაშვებაა).", en: "Part of the budget cannot be spent: these places do not have enough visitors (a demo assumption)." },
  steps: { ka: "როგორ ითვლება", en: "How it is calculated" },
  s1: { ka: "თანხა გადადის ნახვებში. მაგალითად, საძიებო ადგილზე ყოველ 1 000 ნახვას €6 ჯდება.", en: "Money turns into views. For example, in the search slot every 1,000 views cost €6." },
  s2: { ka: "ნახვებიდან კლიკები: ზოგი ადამიანი რეკლამას დააჭერს. ეს წილი მაგალითადაა აღებული.", en: "Views turn into clicks: some people click the ad. This share is an example figure." },
  s3: { ka: "კლიკებიდან სიაში დამატება: ზოგი მათგანი პროდუქტს საყიდლების სიაში დაამატებს.", en: "Clicks turn into list additions: some of them add the product to their shopping list." },
  s4: { ka: "დამატებიდან რეალური ყიდვა: ყველა, ვინც დაამატა, არ იყიდის. ამას „დამატებით პარამეტრებში“ თავად ირჩევთ.", en: "List additions turn into purchases: not everyone who adds an item buys it. You set this under “More options”." },
  s5: { ka: "ყიდვები × საშუალო თანხა = გაყიდვა.", en: "Purchases × average amount = sales." },
  s6: { ka: "გაყიდვა × მაღაზიის წილი − ხარჯი = რჩება.", en: "Sales × the share the store keeps − spending = what is left." },
  factTitle: { ka: "რა არის „დაშვება“ და რა „ფაქტი“", en: "What “assumption” and “fact” mean" },
  factText: {
    ka: "ფაქტი არის ციფრი, რომელიც წყაროთი დავადასტურეთ, მაგალითად ესპანეთის სუპერმარკეტების წილი (იხ. ესპანეთის ბაზრის თავი). დაშვება არის ჩვენი ვარაუდი იმის შესახებ, რაც ჯერ არ გაგვიზომია: რამდენი ადამიანი დააჭერს რეკლამას, რამდენი იყიდის, რა ღირს რეკლამა და გეგმა. კალკულატორში ყველა ეს ციფრი დაშვებაა და მათი შეცვლა შეგიძლიათ. რეალურ მაჩვენებლებს მხოლოდ მაშინ მივიღებთ, როცა პირველი მაღაზიები ჩაერთვებიან.",
    en: "A fact is a figure we have confirmed with a source, such as Spanish supermarket shares (see the Spanish market chapter). An assumption is our guess about something we have not measured yet: how many people click an ad, how many buy, and what ads and plans cost. In the calculator, all of these numbers are assumptions and you can change them. We will have real figures only once the first stores join.",
  },
  velaTitle: { ka: "რამდენს შეიძლება შოულობდეს Vela თვეში", en: "What Vela could earn per month" },
  velaIntro: {
    ka: "ვითვლით, რამდენს გადაიხდიან ფასიანი მაღაზიები გეგმებში და რეკლამაში, და რამდენი მაღაზია გვჭირდება ჩვენი ხარჯის დასაფარად.",
    en: "We estimate what paying stores would spend on plans and ads, and how many stores we need to cover our own costs.",
  },
  stores: { ka: "ფასიანი მაღაზიების რაოდენობა", en: "Number of paying stores" },
  storesHint: { ka: "რამდენი მაღაზია იხდის ყოველთვიურად", en: "How many stores pay each month" },
  velaPlan: { ka: "რომელ გეგმაზე არიან", en: "Which plan they are on" },
  adPerStore: { ka: "ერთი მაღაზიის რეკლამის თვიური თანხა", en: "One store's monthly ad spending" },
  adHint: { ka: "საშუალოდ, თითო მაღაზიაზე", en: "On average, per store" },
  runCost: { ka: "Vela-ს თვიური ხარჯი", en: "Vela's monthly costs" },
  runCostHint: { ka: "მაგალითია. ჩაწერეთ თქვენი შეფასება", en: "An example. Enter your own estimate" },
  mrr: { ka: "თვიური შემოსავალი", en: "Monthly income" },
  arr: { ka: "წლიური შემოსავალი (თვიური ×12)", en: "Yearly income (monthly ×12)" },
  fromPlans: { ka: "გეგმებიდან", en: "From plans" },
  fromAds: { ka: "რეკლამიდან", en: "From ads" },
  breakeven: { ka: "რამდენი ფასიანი მაღაზია ფარავს ხარჯს", en: "Paying stores needed to cover costs" },
  noPaying: { ka: "ფასიანი მაღაზია ჯერ არ არის", en: "No paying stores yet" },
  velaNote: { ka: "გეგმებისა და რეკლამის ფასები დემოსთვის გვაქვს ჩაწერილი და მაღაზიებთან არ გადაგვიმოწმებია.", en: "The plan and ad prices are set for the demo. We have not checked them with stores." },
  chart: { ka: "ესპანეთის სუპერმარკეტების წილი გაყიდვებში, %", en: "Spanish supermarkets' share of sales, %" },
  chartNote: { ka: "Worldpanel/Kantar-ის შეფასება (2026, I კვარტალი). წყაროების გამოთვლის მეთოდი განსხვავდება. ხუთი ქსელი გაყიდვების დაახლოებით ნახევარს იღებს.", en: "Worldpanel/Kantar estimate (Q1 2026). Sources use different methods. The five chains take about half of sales." },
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

function Range({ id, label, hint, value, min, max, step, onChange, show }: { id: string; label: string; hint?: string; value: number; min: number; max: number; step: number; onChange: (n: number) => void; show: string }) {
  return (
    <div className="grid gap-1">
      <label htmlFor={id} className="flex justify-between gap-3 text-sm font-medium">
        <span>{label}</span>
        <span className="shrink-0 font-bold text-green-800">{show}</span>
      </label>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="h-6 w-full cursor-pointer accent-green-600" />
      {hint && <p className="text-xs text-gray-600">{hint}</p>}
    </div>
  )
}

function Out({ label, value, hint, strong }: { label: string; value: string; hint?: string; strong?: boolean }) {
  return (
    <div className={`rounded-xl p-3 ring-1 ${strong ? "bg-green-50 ring-green-200" : "bg-white ring-border"}`}>
      <p className="text-xs text-gray-600">{label}</p>
      <p className={`tabular-nums ${strong ? "text-2xl font-bold text-green-800" : "text-lg font-semibold"}`}>{value}</p>
      {hint && <p className="mt-1 text-xs text-gray-600">{hint}</p>}
    </div>
  )
}

function Badge({ lang }: { lang: Lang }) {
  return <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-semibold text-yellow-900 ring-1 ring-yellow-300">{t("badge", lang)}</span>
}

/** What one store gets from an ad budget, using the platform's demo assumptions. */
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

  const chain = [
    { label: t("shown", lang), value: num(r.impressions) },
    { label: t("clicksOut", lang), value: num(r.clicks) },
    { label: t("adds", lang), value: num(r.adds) },
    { label: t("baskets", lang), value: num(r.baskets) },
  ]

  return (
    <div className="rounded-3xl border bg-white p-4 shadow-soft sm:p-6">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xl font-bold">{t("storeTitle", lang)}</h3>
        <Badge lang={lang} />
      </div>
      <p className="mb-1 max-w-3xl text-gray-700">{t("storeIntro", lang)}</p>
      <p className="mb-5 text-sm font-medium text-green-800">{t("howText", lang)}</p>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div className="space-y-4">
          <div role="group" aria-label={t("presets", lang)} className="flex flex-wrap gap-2">
            {(["small", "regional", "national"] as const).map((k) => (
              <button key={k} aria-pressed={preset === k} onClick={() => apply(k)} className={`min-h-11 rounded-full px-4 py-2 text-sm font-semibold ring-1 transition-colors focus-visible:outline-none focus-visible:ring-2 ${preset === k ? "bg-green-600 text-white ring-green-600" : "bg-white ring-border hover:bg-green-50"}`}>
                {t(k, lang)}
              </button>
            ))}
          </div>
          <Range id="c-budget" label={t("budget", lang)} hint={t("budgetHint", lang)} value={budget} min={50} max={6000} step={50} onChange={(n) => { setBudget(n); setPreset("") }} show={eur(budget)} />
          <Range id="c-basket" label={t("basket", lang)} hint={t("basketHint", lang)} value={basket} min={5} max={80} step={1} onChange={setBasket} show={eur(basket)} />
          <Range id="c-margin" label={t("margin", lang)} hint={t("marginHint", lang)} value={margin} min={1} max={40} step={1} onChange={setMargin} show={`${margin}%`} />
          <details className="rounded-xl border p-3">
            <summary className="min-h-6 cursor-pointer text-sm font-semibold">{t("more", lang)}</summary>
            <div className="mt-3 space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="grid gap-1 text-sm font-medium">
                  {t("plan", lang)}
                  <select value={plan} onChange={(e) => { setPlan(e.target.value as PlanId); setPreset("") }} className="h-11 rounded-md border bg-white px-2">
                    {PLANS.map((p) => (<option key={p.id} value={p.id}>{p.name} — {p.price === 0 ? "€0" : `€${p.price}/mo`}</option>))}
                  </select>
                  <span className="text-xs font-normal text-gray-600">{t("planHint", lang)}</span>
                </label>
                <label className="grid gap-1 text-sm font-medium">
                  {t("billing", lang)}
                  <select value={billing} onChange={(e) => setBilling(e.target.value as Billing)} className="h-11 rounded-md border bg-white px-2">
                    <option value="cpm">{t("views", lang)}</option>
                    <option value="cpc">{t("clicks", lang)}</option>
                  </select>
                  <span className="text-xs font-normal text-gray-600">{t("billingHint", lang)}</span>
                </label>
              </div>
              <Range id="c-purchase" label={t("purchase", lang)} hint={t("purchaseHint", lang)} value={purchase} min={5} max={80} step={1} onChange={setPurchase} show={`${purchase}%`} />
              <p className="text-xs text-gray-600">
                {t("placements", lang)}: {r.allowed.map((p) => p.label).join(", ")}. {t("split", lang)}.
              </p>
            </div>
          </details>
        </div>

        <div className="space-y-4">
          <div>
            <p className="mb-2 text-sm font-semibold">{t("chain", lang)}</p>
            <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {chain.map((c, i) => (
                <li key={c.label} className="relative rounded-xl bg-gray-50 p-3 ring-1 ring-border">
                  <p className="text-xs text-gray-600">{i + 1}. {c.label}</p>
                  <p className="text-lg font-semibold tabular-nums">{c.value}</p>
                </li>
              ))}
            </ol>
          </div>
          <div aria-live="polite" className="space-y-3">
            <p className="text-sm font-semibold">{t("result", lang)}</p>
            <div className="grid gap-3 sm:grid-cols-3">
              <Out label={t("sales", lang)} value={eur(r.sales)} />
              <Out label={t("cost", lang)} value={eur(r.cost)} />
              <Out label={t("net", lang)} value={`${r.net < 0 ? "−" : ""}${eur(Math.abs(r.net))}`} strong />
            </div>
            <p className="text-xs text-gray-600">{t("netHint", lang)}</p>
            {r.capped && <p className="rounded-xl bg-yellow-50 p-3 text-xs text-yellow-900 ring-1 ring-yellow-200">{t("capped", lang)}</p>}
          </div>
          <details className="rounded-xl border p-3">
            <summary className="min-h-6 cursor-pointer text-sm font-semibold">{t("details", lang)}</summary>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <Out label={t("perBasket", lang)} value={r.baskets ? eur2(r.perBasket) : "—"} />
              <Out label={t("roas", lang)} value={r.cost ? eur2(r.roas) : "—"} />
            </div>
          </details>
        </div>
      </div>

      <div className="mt-6 grid gap-4 border-t pt-5 md:grid-cols-2">
        <div>
          <h4 className="mb-2 font-semibold">{t("steps", lang)}</h4>
          <ol className="list-decimal space-y-1 pl-5 text-sm text-gray-700">
            {(["s1", "s2", "s3", "s4", "s5", "s6"] as const).map((k) => (<li key={k}>{t(k, lang)}</li>))}
          </ol>
        </div>
        <div>
          <h4 className="mb-2 font-semibold">{t("factTitle", lang)}</h4>
          <p className="text-sm text-gray-700">{t("factText", lang)}</p>
        </div>
      </div>
    </div>
  )
}

/** What Vela itself earns from a given number of paying stores. */
export function VelaCalculator({ lang }: { lang: Lang }) {
  const [stores, setStores] = useState(25)
  const [tier, setTier] = useState<1 | 2>(1)
  const [ad, setAd] = useState(150)
  const [cost, setCost] = useState(3000)

  const fee = PLANS[tier].price
  const fromPlans = stores * fee
  const fromAds = stores * ad
  const mrr = fromPlans + fromAds
  const perStore = stores ? mrr / stores : 0
  const breakeven = perStore ? Math.ceil(cost / perStore) : 0

  return (
    <div className="rounded-3xl border bg-white p-4 shadow-soft sm:p-6">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xl font-bold">{t("velaTitle", lang)}</h3>
        <Badge lang={lang} />
      </div>
      <p className="mb-5 max-w-3xl text-gray-700">{t("velaIntro", lang)}</p>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <Range id="v-stores" label={t("stores", lang)} hint={t("storesHint", lang)} value={stores} min={0} max={300} step={1} onChange={setStores} show={String(stores)} />
          <div role="group" aria-label={t("velaPlan", lang)} className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium">{t("velaPlan", lang)}:</span>
            {([1, 2] as const).map((k) => (
              <button key={k} aria-pressed={tier === k} onClick={() => setTier(k)} className={`min-h-11 rounded-full px-4 py-2 text-sm font-semibold ring-1 focus-visible:outline-none focus-visible:ring-2 ${tier === k ? "bg-green-600 text-white ring-green-600" : "bg-white ring-border hover:bg-green-50"}`}>
                {PLANS[k].name} · €{PLANS[k].price}/mo
              </button>
            ))}
          </div>
          <Range id="v-ad" label={t("adPerStore", lang)} hint={t("adHint", lang)} value={ad} min={0} max={2000} step={10} onChange={setAd} show={eur(ad)} />
          <details className="rounded-xl border p-3">
            <summary className="min-h-6 cursor-pointer text-sm font-semibold">{t("more", lang)}</summary>
            <div className="mt-3">
              <Range id="v-cost" label={t("runCost", lang)} hint={t("runCostHint", lang)} value={cost} min={0} max={50000} step={500} onChange={setCost} show={eur(cost)} />
            </div>
          </details>
          <p className="text-xs text-gray-600">{t("velaNote", lang)}</p>
        </div>
        <div className="space-y-3 self-start" aria-live="polite">
          <Out label={t("mrr", lang)} value={eur(mrr)} strong />
          <div className="grid grid-cols-2 gap-3">
            <Out label={t("fromPlans", lang)} value={eur(fromPlans)} />
            <Out label={t("fromAds", lang)} value={eur(fromAds)} />
          </div>
          <Out label={t("arr", lang)} value={eur(mrr * 12)} />
          <Out label={t("breakeven", lang)} value={stores ? String(breakeven) : t("noPaying", lang)} hint={`${t("runCost", lang)}: ${eur(cost)}`} />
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
      <p className="mt-2 text-xs text-gray-600">{t("chartNote", lang)}</p>
    </div>
  )
}
