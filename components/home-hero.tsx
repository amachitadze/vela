"use client"

import Link from "next/link"
import { useMemo } from "react"

import SearchBar from "@/components/search-bar"
import { useCatalog } from "@/components/catalog-provider"

const POPULAR = ["leche", "aceite de oliva", "huevos", "pan", "café", "tomate"]

/** Home hero: big statement, search, quick searches and live catalog numbers. */
export default function HomeHero() {
  const { products, source } = useCatalog()
  const stats = useMemo(() => {
    const stores = new Set<string>()
    let prices = 0
    for (const p of products) {
      for (const pr of p.prices) {
        stores.add(pr.store)
        prices++
      }
    }
    return [
      { value: products.length, label: "Products tracked" },
      { value: stores.size, label: "Supermarkets" },
      { value: prices, label: "Live prices" },
    ]
  }, [products])

  return (
    <section className="relative z-10 mb-14 rounded-[2rem] text-white sm:mb-16">
      {/* Decorative background (clipped separately so the search dropdown can overflow) */}
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-[2rem] bg-gradient-to-br from-green-950 via-green-900 to-green-700">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-green-400/30 blur-3xl" />
        <div className="absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-accent/20 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(rgb(255_255_255/0.08)_1px,transparent_1px)] [background-size:22px_22px]" />
      </div>

      <div className="relative px-5 py-12 text-center sm:px-10 sm:py-16 md:py-20">
        <span className="mb-6 inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-medium text-green-50 ring-1 ring-white/20 backdrop-blur">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
          </span>
          Live supermarket prices · Spain
        </span>

        <h1 className="mx-auto mb-4 max-w-3xl text-4xl font-bold leading-[1.05] sm:text-5xl md:text-6xl">
          Find the best prices. <span className="text-accent">Every time.</span>
        </h1>
        <p className="mx-auto mb-8 max-w-xl text-base text-green-50/80 sm:text-lg">
          Search once, compare every supermarket and build the cheapest basket for your week.
        </p>

        <div className="mx-auto max-w-2xl">
          <SearchBar />
        </div>

        <div className="mx-auto mt-5 flex max-w-2xl flex-wrap items-center justify-center gap-2">
          <span className="text-xs text-green-50/70">Popular:</span>
          {POPULAR.map((q) => (
            <Link
              key={q}
              href={`/search?q=${encodeURIComponent(q)}`}
              className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white ring-1 ring-white/15 transition-colors hover:bg-white/20"
            >
              {q}
            </Link>
          ))}
        </div>

        <dl className="mx-auto mt-10 grid max-w-2xl grid-cols-3 gap-2 sm:gap-4">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col-reverse rounded-2xl bg-white/[0.08] px-2 py-3 ring-1 ring-white/15 backdrop-blur sm:py-4">
              <dt className="text-[11px] text-green-50/70 sm:text-xs">{s.label}</dt>
              <dd className="text-xl font-bold tabular-nums sm:text-3xl">
                {source === "loading" ? "—" : s.value.toLocaleString("en-GB")}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

export function SectionHeader({
  title,
  subtitle,
  href,
  cta = "See all",
}: {
  title: string
  subtitle?: string
  href?: string
  cta?: string
}) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4 sm:mb-6">
      <div>
        <h2 className="text-2xl font-bold sm:text-3xl">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-muted-foreground sm:text-base">{subtitle}</p>}
      </div>
      {href && (
        <Link
          href={href}
          className="shrink-0 rounded-full px-3 py-1.5 text-sm font-semibold text-primary transition-colors hover:bg-green-50"
        >
          {cta} →
        </Link>
      )}
    </div>
  )
}
