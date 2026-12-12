"use client"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { Check, ChevronLeft, ChevronRight, ExternalLink, Maximize2, Printer, X } from "lucide-react"

import DemoBadge from "@/components/demo-badge"
import { MarketChart, StoreCalculator, VelaCalculator } from "@/components/platform/calculators"
import StepSlider from "@/components/platform/step-slider"
import { Button } from "@/components/ui/button"
import { PrintPageMode } from "@/components/print-document"
import {
  CHAPTERS, GALLERY, PILOT, RISKS, SHOPPER_STEPS, SOURCES, SPAIN, STATUS_ROWS, STORE_STEPS, TOUCHPOINTS, UI, VALUE,
  pick, type Lang, type L,
} from "@/lib/platform-content"

const STATE_STYLE = {
  ok: "bg-green-100 text-green-900",
  built: "bg-yellow-100 text-yellow-900",
  demo: "bg-orange-100 text-orange-900",
  plan: "bg-gray-200 text-gray-800",
} as const
const STATE_LABEL: Record<keyof typeof STATE_STYLE, L> = {
  ok: { ka: "მუშაობს და შემოწმებულია", en: "Works and is checked" },
  built: { ka: "აგებულია, სრულად არ შემოწმებულა", en: "Built, not fully checked" },
  demo: { ka: "სადემონსტრაციო მონაცემებია", en: "Demo data" },
  plan: { ka: "დაგეგმილია", en: "Planned" },
}
const TOUCH_STYLE = { built: STATE_STYLE.built, demo: STATE_STYLE.demo, planned: STATE_STYLE.plan } as const
const TOUCH_LABEL: Record<"built" | "demo" | "planned", L> = {
  built: { ka: "მუშაობს დემოში", en: "Works in the demo" },
  demo: { ka: "მხოლოდ იმიტაციაა", en: "Simulation only" },
  planned: { ka: "დაგეგმილია", en: "Planned" },
}

function Chapter({ id, kicker, title, lead, children }: { id: string; kicker?: string; title: string; lead?: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-32 py-10 sm:py-14">
      {kicker && <p className="mb-2 text-xs font-bold uppercase tracking-widest text-green-700">{kicker}</p>}
      <h2 id={`${id}-h`} className="mb-3 text-3xl font-bold tracking-tight sm:text-4xl">{title}</h2>
      {lead && <p className="mb-8 max-w-3xl text-lg text-muted-foreground">{lead}</p>}
      {children}
    </section>
  )
}

export default function PlatformPage() {
  const [lang, setLang] = useState<Lang>("ka")
  const [present, setPresent] = useState(false)
  const [idx, setIdx] = useState(0)
  const [active, setActive] = useState("intro")
  const x = (l: L) => pick(l, lang)

  const sections = useMemo(
    () => [
      {
        id: "intro",
        node: (
          <section id="intro" className="py-8 sm:py-12">
            <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-green-950 via-green-900 to-green-700 p-6 text-white sm:p-12">
              <div className="mb-4 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">{lang === "ka" ? "პლატფორმის გაცნობა" : "Platform overview"}</span>
                <DemoBadge label={x(UI.demoNote)} />
              </div>
              <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-6xl">
                {lang === "ka" ? "იპოვეთ იაფად. გაყიდეთ მეტი." : "Find it cheaper. Sell more."}
              </h1>
              <p className="mt-4 max-w-2xl text-lg text-green-50/90">
                {lang === "ka"
                  ? "Vela არის ვებსაიტი, სადაც მყიდველი ადარებს სუპერმარკეტების ფასებს, მაღაზია კი იღებს საკუთარ გვერდს, აქციებსა და რეკლამას. პირველი ბაზარი ესპანეთია."
                  : "Vela is a website where shoppers compare supermarket prices and stores get their own page, sales and ads. Spain is the first market."}
              </p>
            </div>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {[
                { t: { ka: "მყიდველისთვის", en: "For shoppers" }, d: { ka: "ადარებს ფასებს, ადგენს საყიდლების სიას და ირჩევს რეცეპტს. უფასოა.", en: "Compare prices, make a shopping list and pick a recipe. Free." } },
                { t: { ka: "მაღაზიისთვის", en: "For stores" }, d: { ka: "საკუთარი გვერდი, აქციები და რეკლამა, რომელსაც მყიდველი ფასების შედარებისას ხედავს.", en: "Its own page, sales and ads that shoppers see while they compare prices." } },
                { t: { ka: "ვებგვერდის გარეშე მაღაზიისთვის", en: "For shops with no website" }, d: { ka: "აქ შეუძლია პროდუქციის, აქციებისა და სიახლეების გამოქვეყნება.", en: "It can publish its products, sales and news here." } },
              ].map((c) => (
                <div key={c.t.en} className="rounded-2xl border bg-white p-5 shadow-soft">
                  <h3 className="mb-1 font-bold">{x(c.t)}</h3>
                  <p className="text-sm text-muted-foreground">{x(c.d)}</p>
                </div>
              ))}
            </div>
          </section>
        ),
      },
      {
        id: "why",
        node: (
          <Chapter
            id="why"
            kicker={lang === "ka" ? "რატომ შეიქმნა" : "Why it exists"}
            title={lang === "ka" ? "მყიდველი ფასებს ადარებს, მაგრამ მაღაზიას ამ მომენტში ვერ ხვდება" : "Shoppers compare prices, but stores miss that moment"}
            lead={
              lang === "ka"
                ? "ყოველი ქსელის ფასები თავის საიტზეა, პატარა მაღაზიას კი ხშირად საიტი საერთოდ არ აქვს. მყიდველს ყველაფრის შედარება ხელით უწევს. Vela ფასებს ერთ ადგილას აგროვებს და მაღაზიას აძლევს საშუალებას, სწორედ ამ დროს მიაწოდოს მყიდველს თავისი შეთავაზება."
                : "Each chain's prices sit on its own site, and small shops often have no site at all, so shoppers have to compare by hand. Vela puts the prices in one place and lets a store reach the shopper at exactly that moment."
            }
          >
            <div className="grid gap-4 sm:grid-cols-2">
              {SPAIN.facts.slice(0, 2).map((f) => (
                <div key={f.value} className="rounded-2xl border bg-white p-5 shadow-soft">
                  <p className="text-3xl font-bold text-green-700">{f.value}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{x(f.text)}</p>
                </div>
              ))}
            </div>
          </Chapter>
        ),
      },
      {
        id: "shoppers",
        node: (
          <Chapter
            id="shoppers"
            kicker={lang === "ka" ? "როგორ მუშაობს" : "How it works"}
            title={lang === "ka" ? "მყიდველისთვის: 4 ნაბიჯი" : "For shoppers: 4 steps"}
            lead={lang === "ka" ? "ყველა სურათი ჩვენი დემოდანაა. ღილაკზე დაჭერით გაიხსნება ნამდვილი გვერდი." : "Every picture is from our demo. The button opens the real page."}
          >
            <StepSlider steps={SHOPPER_STEPS} lang={lang} label={lang === "ka" ? "მყიდველის ნაბიჯები" : "Shopper steps"} />
          </Chapter>
        ),
      },
      {
        id: "stores",
        node: (
          <Chapter
            id="stores"
            kicker={lang === "ka" ? "როგორ მუშაობს" : "How it works"}
            title={lang === "ka" ? "მაღაზიისთვის: 4 ნაბიჯი" : "For stores: 4 steps"}
            lead={lang === "ka" ? "ყოველი მაღაზია მხოლოდ საკუთარ გვერდსა და ფასებს მართავს. მთავარი ადმინისტრატორი ყველაფერს ხედავს." : "Each store manages only its own page and prices. The main administrator sees everything."}
          >
            <StepSlider steps={STORE_STEPS} lang={lang} label={lang === "ka" ? "მაღაზიის ნაბიჯები" : "Store steps"} />
          </Chapter>
        ),
      },
      {
        id: "sales",
        node: (
          <Chapter
            id="sales"
            kicker={lang === "ka" ? "შემოსავალი" : "Income"}
            title={lang === "ka" ? "სად შეიძლება გაყიდვა და რეკლამა" : "Where selling and advertising fit in"}
            lead={lang === "ka" ? "შვიდი ადგილი, სადაც მაღაზიას მყიდველთან შეხვედრა შეუძლია. ზოგი უკვე მუშაობს დემოში, ზოგი დაგეგმილია." : "Seven places where a store can meet the shopper. Some already work in the demo, others are planned."}
          >
            <div className="grid gap-4 md:grid-cols-2">
              {TOUCHPOINTS.map((tp) => (
                <div key={tp.name.en} className="rounded-2xl border bg-white p-5 shadow-soft">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-bold">{x(tp.name)}</h3>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${TOUCH_STYLE[tp.status]}`}>{x(TOUCH_LABEL[tp.status])}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{x(tp.where)}</p>
                  {tp.href && (
                    <Link href={tp.href} target="_blank" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-green-700 hover:underline">
                      {x(UI.openLive)} <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              ))}
            </div>
          </Chapter>
        ),
      },
      {
        id: "value",
        node: (
          <Chapter
            id="value"
            kicker={lang === "ka" ? "სარგებელი" : "Benefit"}
            title={lang === "ka" ? "რას იღებს პატარა მაღაზია, დიდი ქსელი და Vela" : "What a small store, a large chain and Vela each get"}
          >
            <div className="grid gap-4 lg:grid-cols-3">
              {[VALUE.partner, VALUE.market, VALUE.vela].map((col) => (
                <div key={col.title.en} className="rounded-2xl border bg-white p-6 shadow-soft">
                  <h3 className="mb-3 text-lg font-bold">{x(col.title)}</h3>
                  <ul className="space-y-2.5 text-sm">
                    {col.points.map((p) => (
                      <li key={p.en} className="flex gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-green-600" aria-hidden="true" />
                        <span>{x(p)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Chapter>
        ),
      },
      {
        id: "calc",
        node: (
          <Chapter
            id="calc"
            kicker={lang === "ka" ? "კალკულატორი" : "Calculator"}
            title={lang === "ka" ? "რამდენი შეიძლება მივიღოთ: მაღაზიამ და Vela-მ" : "What a store and Vela could get"}
            lead={
              lang === "ka"
                ? "ორი მარტივი გამოთვლა: პირველი აჩვენებს, რას მიიღებს მაღაზია რეკლამიდან, მეორე — რას მიიღებს Vela მაღაზიებისგან. ციფრები მაგალითია. რეალურ შედეგს პილოტის დროს გავზომავთ."
                : "Two simple calculations: the first shows what a store gets from advertising, the second what Vela gets from stores. The numbers are examples. We will measure real results during the pilot."
            }
          >
            <div className="space-y-6">
              <StoreCalculator lang={lang} />
              <VelaCalculator lang={lang} />
            </div>
          </Chapter>
        ),
      },
      {
        id: "status",
        node: (
          <Chapter id="status" kicker={lang === "ka" ? "გულწრფელად" : "Honestly"} title={lang === "ka" ? "სად ვართ და რა გვაქვს გასაკეთებელი" : "Where we are and what is left to do"}>
            <ul className="grid gap-3 md:grid-cols-2">
              {STATUS_ROWS.map((r) => (
                <li key={r.module.en} className="rounded-2xl border bg-white p-5 shadow-soft">
                  <span className={`mb-2 inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${STATE_STYLE[r.state]}`}>{x(STATE_LABEL[r.state])}</span>
                  <p className="font-medium">{x(r.module)}</p>
                  <p className="mt-1 text-sm text-gray-700">{x(r.note)}</p>
                </li>
              ))}
            </ul>
<div className="mt-6 grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border bg-white p-6 shadow-soft">
                <h3 className="mb-3 font-bold">{lang === "ka" ? "რა შეიძლება შეგვიშალოს ხელი" : "What could get in our way"}</h3>
                <ul className="list-disc space-y-1.5 pl-5 text-sm">{RISKS.map((r) => (<li key={r.en}>{x(r)}</li>))}</ul>
              </div>
              <div className="rounded-2xl border bg-white p-6 shadow-soft">
                <h3 className="mb-3 font-bold">{lang === "ka" ? "შემდეგი ნაბიჯი: საცდელი პროექტი" : "Next step: a pilot project"}</h3>
                <ul className="list-disc space-y-1.5 pl-5 text-sm">{PILOT.map((r) => (<li key={r.en}>{x(r)}</li>))}</ul>
                <p className="mt-3 text-xs text-muted-foreground">{lang === "ka" ? "ვადებსა და ბიუჯეტს დამფუძნებელი განსაზღვრავს." : "The founder sets the timeline and budget."}</p>
              </div>
            </div>
            <div className="mt-6 rounded-2xl bg-muted/40 p-5 text-sm">
              <h3 className="mb-2 font-bold">{lang === "ka" ? "წყაროები" : "Sources"}</h3>
              <ul className="space-y-1">
                {SOURCES.map((s) => (
                  <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer" className="text-green-700 hover:underline">{s.label}</a></li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-muted-foreground">
                {lang === "ka"
                  ? "აქ არ წერია მომხმარებლების, შემოსავლის, გუნდისა და პარტნიორების რაოდენობა, რადგან ეს ჯერ არ არსებობს."
                  : "There are no figures for users, income, team or partners here because none exist yet."}
              </p>
            </div>
          </Chapter>
        ),
      },
      {
        id: "spain",
        node: (
          <Chapter
            id="spain"
            kicker="España"
            title={lang === "ka" ? "ესპანეთის ბაზარი: რას ვხედავთ" : "The Spanish market: what we see"}
            lead={x(SPAIN.caveat)}
          >
            <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
              <MarketChart lang={lang} />
              <div className="rounded-3xl border bg-white p-6 shadow-soft">
                <h3 className="mb-3 text-lg font-bold">{lang === "ka" ? "რას ნიშნავს ეს Vela-სთვის" : "What this means for Vela"}</h3>
                <ul className="mb-4 space-y-2 text-sm">
                  {SPAIN.facts.slice(2).map((f) => (
                    <li key={f.value}><strong className="text-green-800">{f.value}</strong> {x(f.text)}</li>
                  ))}
                </ul>
                <ul className="space-y-2.5 text-sm">
                  {[
                    { ka: "ფასების შედარებაზე მოთხოვნა არსებობს (Ipsos, OCU).", en: "There is demand for price comparison (Ipsos, OCU)." },
                    { ka: "ხუთი ქსელი გაყიდვების დაახლოებით ნახევარს იღებს, ამიტომ დიდი ქსელებიც გვჭირდება და პატარა მაღაზიებიც.", en: "Five chains take about half of sales, so we need both large chains and small stores." },
                    { ka: "დიდი ქსელები რეკლამას საკუთარ საიტსა და აპშიც ყიდიან, ამიტომ პირველი კლიენტები, სავარაუდოდ, პატარა და რეგიონული მაღაზიები იქნებიან.", en: "Large chains also sell ads on their own sites and apps, so our first customers are more likely small and regional stores." },
                    { ka: "გეგმის ფასები (€99 და €249) და რეკლამის ფასი (€6 ყოველ 1 000 ნახვაზე) მაგალითია. მაღაზიები გადასახდელად თანახმა არიან თუ არა, საცდელმა პროექტმა უნდა გვითხრას.", en: "The plan prices (€99 and €249) and the ad price (€6 per 1,000 views) are examples. The pilot must tell us whether stores are willing to pay." },
                  ].map((p) => (
                    <li key={p.en} className="flex gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-green-600" aria-hidden="true" />
                      <span>{x(p)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Chapter>
        ),
      },
      {
        id: "gallery",
        node: (
          <Chapter id="gallery" kicker={lang === "ka" ? "ეკრანები" : "Screens"} title={lang === "ka" ? "გალერეა" : "Gallery"} lead={lang === "ka" ? "ყველა ეკრანი ერთ ადგილას. ბარათზე დაჭერით გაიხსნება ნამდვილი გვერდი." : "All screens in one place. Click a card to open the real page."}>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {GALLERY.map((g) => (
                <Link key={g.image} href={g.href} target="_blank" className="group overflow-hidden rounded-2xl border bg-white shadow-soft transition-shadow hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={g.image} alt={x(g.title)} width={800} height={506} loading="lazy" className="aspect-[800/506] w-full object-cover transition-transform group-hover:scale-[1.02]" />
                  <div className="flex items-center justify-between gap-2 p-3">
                    <span className="text-sm font-semibold">{x(g.title)}</span>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      {g.login && <span>{lang === "ka" ? "საჭიროა ანგარიში" : "needs login"}</span>}
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </Chapter>
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lang],
  )

  // Highlight the chapter being read
  useEffect(() => {
    if (present) return
    const obs = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (hit) setActive(hit.target.id)
      },
      { rootMargin: "-30% 0px -60% 0px" },
    )
    CHAPTERS.forEach((c) => {
      const el = document.getElementById(c.id)
      if (el) obs.observe(el)
    })
    return () => obs.disconnect()
  }, [present, lang])

  // Presentation mode: arrow keys, Escape
  useEffect(() => {
    if (!present) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return setPresent(false)
      const t = e.target as HTMLElement | null
      if (t && typeof t.closest === "function" && t.closest("input,select,textarea,[role=region]")) return
      if (e.key === "ArrowRight") setIdx((i) => Math.min(sections.length - 1, i + 1))
      if (e.key === "ArrowLeft") setIdx((i) => Math.max(0, i - 1))
    }
    window.addEventListener("keydown", onKey)
    document.body.style.overflow = "hidden"
    return () => {
      window.removeEventListener("keydown", onKey)
      document.body.style.overflow = ""
    }
  }, [present, sections.length])

  const langToggle = (
    <div role="group" aria-label="Language" className="flex rounded-full bg-muted p-1 text-sm font-semibold">
      {(["ka", "en"] as const).map((l) => (
        <button key={l} aria-pressed={lang === l} onClick={() => setLang(l)} className={`min-h-9 rounded-full px-4 py-1.5 ${lang === l ? "bg-green-600 text-white" : ""}`}>
          {l === "ka" ? "ქართ" : "EN"}
        </button>
      ))}
    </div>
  )

  if (present) {
    return (
      <div className="fixed inset-0 z-[60] flex flex-col bg-background" role="dialog" aria-modal="true" aria-label={x(UI.title)}>
        <div className="flex items-center justify-between gap-3 border-b px-4 py-2">
          <span className="text-sm font-semibold">{idx + 1} / {sections.length} · {x(CHAPTERS[idx]?.label ?? UI.title)}</span>
          <div className="flex items-center gap-2">
            {langToggle}
            <Button variant="outline" size="sm" onClick={() => setPresent(false)}><X className="mr-1 h-4 w-4" aria-hidden="true" />{x(UI.exit)}</Button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          <div className="container mx-auto max-w-6xl px-4">{sections[idx].node}</div>
        </div>
        <div className="flex items-center justify-between border-t px-4 py-2">
          <Button variant="outline" onClick={() => setIdx((i) => Math.max(0, i - 1))} disabled={idx === 0}><ChevronLeft className="mr-1 h-4 w-4" aria-hidden="true" />{x(UI.prev)}</Button>
          <div className="flex gap-1.5" aria-hidden="true">
            {sections.map((s, n) => (<span key={s.id} className={`h-2 rounded-full ${n === idx ? "w-6 bg-green-600" : "w-2 bg-gray-300"}`} />))}
          </div>
          <Button onClick={() => setIdx((i) => Math.min(sections.length - 1, i + 1))} disabled={idx === sections.length - 1}>{x(UI.next)}<ChevronRight className="ml-1 h-4 w-4" aria-hidden="true" /></Button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <PrintPageMode />
      <div className="sticky top-16 z-30 border-b bg-background/90 backdrop-blur print:hidden">
        <div className="container mx-auto flex max-w-6xl items-center gap-3 px-4 py-2">
          <nav aria-label={x(UI.title)} className="flex flex-1 gap-1 overflow-x-auto">
            {CHAPTERS.map((c, n) => (
              <a
                key={c.id}
                href={`#${c.id}`}
                aria-current={active === c.id ? "true" : undefined}
                className={`whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${active === c.id ? "bg-green-600 text-white" : "hover:bg-green-50"}`}
                onClick={() => setIdx(n)}
              >
                {x(c.label)}
              </a>
            ))}
          </nav>
          {langToggle}
          <Button size="sm" variant="outline" aria-label={lang === "ka" ? "ბეჭდვა ან PDF-ად შენახვა" : "Print or save as PDF"} onClick={() => window.print()}>
            <Printer className="h-4 w-4 sm:mr-1.5" aria-hidden="true" />
            <span className="hidden sm:inline">PDF</span>
          </Button>
          <Button size="sm" aria-label={x(UI.present)} onClick={() => { setIdx(Math.max(0, CHAPTERS.findIndex((c) => c.id === active))); setPresent(true) }}>
            <Maximize2 className="mr-1.5 h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">{x(UI.present)}</span>
          </Button>
        </div>
      </div>
      <div className="container mx-auto max-w-6xl px-4 pb-16">
        {sections.map((s) => (<div key={s.id}>{s.node}</div>))}
      </div>
    </div>
  )
}
