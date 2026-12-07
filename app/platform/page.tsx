"use client"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { Check, ChevronLeft, ChevronRight, ExternalLink, Maximize2, X } from "lucide-react"

import DemoBadge from "@/components/demo-badge"
import { MarketChart, StoreCalculator, VelaCalculator } from "@/components/platform/calculators"
import StepSlider from "@/components/platform/step-slider"
import { Button } from "@/components/ui/button"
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
  ok: { ka: "გაკეთებულია და შემოწმებულია", en: "Done and verified" },
  built: { ka: "გაკეთებულია, არ არის სრულად შემოწმებული", en: "Built, not fully verified" },
  demo: { ka: "დემო მონაცემია", en: "Demo data" },
  plan: { ka: "გეგმაა", en: "Planned" },
}
const TOUCH_STYLE = { built: STATE_STYLE.built, demo: STATE_STYLE.demo, planned: STATE_STYLE.plan } as const
const TOUCH_LABEL: Record<"built" | "demo" | "planned", L> = {
  built: { ka: "აშენებულია დემოში", en: "Built in the demo" },
  demo: { ka: "სიმულაციაა", en: "Simulation" },
  planned: { ka: "გეგმაა", en: "Planned" },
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
                <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">{lang === "ka" ? "პლატფორმის პრეზენტაცია" : "Platform presentation"}</span>
                <DemoBadge label={x(UI.demoNote)} />
              </div>
              <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-6xl">
                {lang === "ka" ? "იპოვე იაფი. გაყიდე მეტი." : "Find it cheaper. Sell more."}
              </h1>
              <p className="mt-4 max-w-2xl text-lg text-green-50/90">
                {lang === "ka"
                  ? "Vela ადარებს სუპერმარკეტების ფასებს მყიდველისთვის და აძლევს მაღაზიას საკუთარ ვებგვერდს, აქციებს და რეკლამას — ერთ ადგილას. პირველი ბაზარი ესპანეთია."
                  : "Vela compares supermarket prices for shoppers and gives every store its own web page, sales and ads in one place. Spain is the first market."}
              </p>
            </div>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {[
                { t: { ka: "მყიდველისთვის", en: "For shoppers" }, d: { ka: "ფასების შედარება, სია, რეცეპტები. უფასოა.", en: "Price comparison, lists, recipes. Free." } },
                { t: { ka: "მაღაზიისთვის", en: "For stores" }, d: { ka: "საკუთარი გვერდი, აქციები, რეკლამა, სტატისტიკა.", en: "Own page, sales, ads, statistics." } },
                { t: { ka: "პატარა მაღაზიისთვის ვებგვერდი", en: "A website for small shops" }, d: { ka: "ვისაც ინტერნეტ-მაღაზია არ აქვს, აქ გამოაქვეყნებს პროდუქციას და ამბებს.", en: "Shops with no web shop publish products and news here." } },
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
            title={lang === "ka" ? "მყიდველი ადარებს ფასებს. მაღაზიას კი ამ მომენტში ვერ ხვდება." : "Shoppers compare prices. Stores miss that moment."}
            lead={
              lang === "ka"
                ? "ფასების შედარება სურსათზე დანაწევრებულია: ყოველი ქსელი საკუთარ საიტზეა, პატარა მაღაზიას კი ხშირად საერთოდ არ აქვს. Vela აერთიანებს ორივე მხარეს."
                : "Grocery price comparison is fragmented: each chain sits on its own site, and small shops often have none. Vela joins both sides."
            }
          >
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {SPAIN.facts.map((f) => (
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
            title={lang === "ka" ? "მყიდველისთვის: 5 ნაბიჯი" : "For shoppers: 5 steps"}
            lead={lang === "ka" ? "ყველა ეკრანი ცოცხალი დემოდანაა; ღილაკი ხსნის რეალურ გვერდს." : "Every screen is from the live demo; the button opens the real page."}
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
            title={lang === "ka" ? "მაღაზიისთვის: 6 ნაბიჯი" : "For stores: 6 steps"}
            lead={lang === "ka" ? "ყოველი მაღაზია მართავს მხოლოდ საკუთარ სივრცეს; Super admin ხედავს მთლიან სურათს." : "Each store manages only its own space; the super admin sees the whole picture."}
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
            kicker={lang === "ka" ? "მონეტიზაცია" : "Monetisation"}
            title={lang === "ka" ? "სად შეიძლება გაყიდვების ჩაშენება" : "Where sales can be built in"}
            lead={lang === "ka" ? "შვიდი შეხების წერტილი — რომელი უკვე მუშაობს დემოში და რომელი გეგმაა." : "Seven touchpoints — which already work in the demo and which are planned."}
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
            kicker={lang === "ka" ? "მოგება" : "Benefit"}
            title={lang === "ka" ? "რატომ არის მომგებიანი პარტნიორისთვის, მარკეტისთვის და Vela-სთვის" : "Why it pays: for partners, markets and Vela"}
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
            kicker={lang === "ka" ? "გამოთვლა" : "Calculation"}
            title={lang === "ka" ? "რა შედეგზე გავა მაღაზია და Vela" : "What a store and Vela can expect"}
            lead={
              lang === "ka"
                ? "გადაადგილე სლაიდერები. მოდელი იყენებს პლატფორმის დემო-ბენჩმარკებს (ნახვები, CTR, კალათა) — ეს ჰიპოთეზაა, რომელიც პილოტმა უნდა გადაამოწმოს."
                : "Move the sliders. The model uses the platform's demo benchmarks (views, click rate, basket) — a hypothesis the pilot must verify."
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
        id: "spain",
        node: (
          <Chapter
            id="spain"
            kicker="España"
            title={lang === "ka" ? "ესპანური ბაზრის მაგალითი" : "The Spanish market as the example"}
            lead={x(SPAIN.caveat)}
          >
            <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
              <MarketChart lang={lang} />
              <div className="rounded-3xl border bg-white p-6 shadow-soft">
                <h3 className="mb-3 text-lg font-bold">{lang === "ka" ? "რას ნიშნავს ეს Vela-სთვის" : "What this means for Vela"}</h3>
                <ul className="space-y-2.5 text-sm">
                  {[
                    { ka: "მოთხოვნა ფასების შედარებაზე რეალურია (Ipsos, OCU).", en: "Demand for price comparison is real (Ipsos, OCU)." },
                    { ka: "ბაზარი კონცენტრირებულია: ხუთი ქსელი ≈ ბრუნვის ნახევარი, ამიტომ ორივე ტიპის მაღაზია საჭიროა.", en: "The market is concentrated: five chains ≈ half of sales, so both kinds of store matter." },
                    { ka: "დიდ ქსელებს საკუთარი retail-media აქვთ; პირველი მყიდველი უფრო პატარა და რეგიონული მაღაზიებია.", en: "Large chains run their own retail media; the first buyers are likelier small and regional stores." },
                    { ka: "ფასები (€99/€249, CPM) ჯერ არცერთი წყაროთი არ მოწმდება — ეს პილოტის პირველი კითხვაა.", en: "The prices (€99/€249, CPM) are not verified by any source yet — the pilot's first question." },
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
          <Chapter id="gallery" kicker={lang === "ka" ? "ეკრანები" : "Screens"} title={lang === "ka" ? "გალერეა" : "Gallery"} lead={lang === "ka" ? "დააჭირე ბარათს, რომ ცოცხალი გვერდი გაიხსნას." : "Click a card to open the live page."}>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {GALLERY.map((g) => (
                <Link key={g.image} href={g.href} target="_blank" className="group overflow-hidden rounded-2xl border bg-white shadow-soft transition-shadow hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={g.image} alt={x(g.title)} width={800} height={506} loading="lazy" className="aspect-[800/506] w-full object-cover transition-transform group-hover:scale-[1.02]" />
                  <div className="flex items-center justify-between gap-2 p-3">
                    <span className="text-sm font-semibold">{x(g.title)}</span>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      {g.login && <span>{lang === "ka" ? "ანგარიში" : "login"}</span>}
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </Chapter>
        ),
      },
      {
        id: "status",
        node: (
          <Chapter id="status" kicker={lang === "ka" ? "გულწრფელად" : "Honestly"} title={lang === "ka" ? "სად ვართ და რა არის შემდეგი" : "Where we are and what is next"}>
            <div className="overflow-x-auto rounded-2xl border bg-white shadow-soft">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-muted/50 text-left">
                    <th className="p-3">{lang === "ka" ? "მოდული" : "Module"}</th>
                    <th className="p-3">{lang === "ka" ? "სტატუსი" : "Status"}</th>
                    <th className="p-3">{lang === "ka" ? "კომენტარი" : "Note"}</th>
                  </tr>
                </thead>
                <tbody>
                  {STATUS_ROWS.map((r) => (
                    <tr key={r.module.en} className="border-t align-top">
                      <td className="p-3">{x(r.module)}</td>
                      <td className="p-3"><span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${STATE_STYLE[r.state]}`}>{x(STATE_LABEL[r.state])}</span></td>
                      <td className="p-3 text-muted-foreground">{x(r.note)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border bg-white p-6 shadow-soft">
                <h3 className="mb-3 font-bold">{lang === "ka" ? "მთავარი რისკები" : "Main risks"}</h3>
                <ul className="list-disc space-y-1.5 pl-5 text-sm">{RISKS.map((r) => (<li key={r.en}>{x(r)}</li>))}</ul>
              </div>
              <div className="rounded-2xl border bg-white p-6 shadow-soft">
                <h3 className="mb-3 font-bold">{lang === "ka" ? "შემდეგი ნაბიჯი: პილოტი" : "Next step: a pilot"}</h3>
                <ul className="list-disc space-y-1.5 pl-5 text-sm">{PILOT.map((r) => (<li key={r.en}>{x(r)}</li>))}</ul>
                <p className="mt-3 text-xs text-muted-foreground">{lang === "ka" ? "ვადები და ბიუჯეტი დამფუძნებლის გადაწყვეტილებაა." : "Timeline and budget are the founder's decision."}</p>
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
                  ? "ამ გვერდზე არ არის მომხმარებლების, შემოსავლის, გუნდის ან პარტნიორობების რიცხვები, რადგან ისინი ჯერ არ არსებობს."
                  : "This page has no user, revenue, team or partnership numbers because none exist yet."}
              </p>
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
      if (e.key === "Escape") setPresent(false)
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
        <button key={l} aria-pressed={lang === l} onClick={() => setLang(l)} className={`rounded-full px-3 py-1 ${lang === l ? "bg-green-600 text-white" : ""}`}>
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
      <div className="sticky top-16 z-30 border-b bg-background/90 backdrop-blur">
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
          <Button size="sm" onClick={() => { setIdx(Math.max(0, CHAPTERS.findIndex((c) => c.id === active))); setPresent(true) }}>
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
