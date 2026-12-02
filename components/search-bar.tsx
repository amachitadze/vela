"use client"

import type React from "react"
import { useEffect, useId, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowRight, Clock, Scan, Search, TrendingUp, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet"
import { BarcodeScanner } from "@/components/barcode-scanner"
import { useAppStore } from "@/lib/store"
import { useCatalog } from "@/components/catalog-provider"
import { lowestPrice, searchCatalog, type CatalogProduct } from "@/lib/catalog"

interface SearchBarProps {
  initialQuery?: string
  showBarcodeScanner?: boolean
}

type Option =
  | { kind: "product"; product: CatalogProduct }
  | { kind: "recent"; text: string }
  | { kind: "search"; text: string }

const MAX_RESULTS = 6

function cheapest(p: CatalogProduct) {
  if (p.prices.length === 0) return null
  const min = lowestPrice(p)
  return { price: min, store: p.prices.find((x) => x.price === min)?.store ?? "" }
}

/**
 * Search box with a live dropdown built from the real catalog:
 * - empty: recent searches + popular products (most stores priced)
 * - typing: matching products (name, brand, category) + "search for …"
 * Keyboard: ↑/↓ to move, Enter to open, Esc to close.
 */
export default function SearchBar({ initialQuery = "", showBarcodeScanner = true }: SearchBarProps) {
  const router = useRouter()
  const listboxId = useId()
  const wrapperRef = useRef<HTMLDivElement>(null)
  const { products } = useCatalog()
  const { searchHistory, addToSearchHistory, clearSearchHistory } = useAppStore()

  const [query, setQuery] = useState(initialQuery)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const [scannerOpen, setScannerOpen] = useState(false)

  useEffect(() => setQuery(initialQuery), [initialQuery])

  // Close when clicking outside
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", onDown)
    return () => document.removeEventListener("mousedown", onDown)
  }, [])

  const q = query.trim()
  const popular = useMemo(
    () => [...products].sort((a, b) => b.prices.length - a.prices.length || a.name.localeCompare(b.name)).slice(0, MAX_RESULTS),
    [products],
  )
  const matches = useMemo(() => (q ? searchCatalog({ q }, products).slice(0, MAX_RESULTS) : []), [q, products])

  const options: Option[] = q
    ? [...matches.map((product) => ({ kind: "product" as const, product })), { kind: "search", text: q }]
    : [
        ...searchHistory.slice(0, 4).map((text) => ({ kind: "recent" as const, text })),
        ...popular.map((product) => ({ kind: "product" as const, product })),
      ]

  useEffect(() => setActive(-1), [q, open])

  const goSearch = (text: string) => {
    const t = text.trim()
    if (!t) return
    addToSearchHistory(t)
    setOpen(false)
    router.push(`/search?q=${encodeURIComponent(t)}`)
  }

  const choose = (opt: Option) => {
    setOpen(false)
    if (opt.kind === "product") {
      if (q) addToSearchHistory(q)
      router.push(`/product/${opt.product.id}`)
    } else {
      setQuery(opt.text)
      goSearch(opt.text)
    }
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault()
      setOpen(true)
      setActive((i) => Math.min(i + 1, options.length - 1))
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setActive((i) => Math.max(i - 1, -1))
    } else if (e.key === "Escape") {
      setOpen(false)
    } else if (e.key === "Enter" && open && active >= 0 && options[active]) {
      e.preventDefault()
      choose(options[active])
    }
  }

  const onBarcode = (barcode: string) => {
    setScannerOpen(false)
    const hit = products.find((p) => p.barcode === barcode)
    if (hit) router.push(`/product/${hit.id}`)
    else goSearch(barcode)
  }

  const optionId = (i: number) => `${listboxId}-opt-${i}`
  const firstProductIndex = q ? 0 : Math.min(searchHistory.length, 4)

  return (
    <div ref={wrapperRef} className="relative w-full text-left">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault()
          goSearch(query)
        }}
      >
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            role="combobox"
            aria-label="Search products"
            aria-expanded={open}
            aria-controls={listboxId}
            aria-autocomplete="list"
            aria-activedescendant={open && active >= 0 ? optionId(active) : undefined}
            autoComplete="off"
            placeholder="Search products, brands, or categories..."
            className={`h-12 rounded-xl bg-white pl-11 shadow-card md:text-base [&::-webkit-search-cancel-button]:hidden ${
              showBarcodeScanner ? "pr-[6.5rem]" : "pr-16"
            }`}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setOpen(true)
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={onKeyDown}
          />
          {/* Right-side actions: one flex row, vertically centred in the input */}
          <div className="absolute inset-y-0 right-1.5 flex items-center gap-1">
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("")
                  setOpen(true)
                }}
                className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
            {showBarcodeScanner && (
              <button
                type="button"
                onClick={() => setScannerOpen(true)}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-primary"
                aria-label="Scan barcode"
              >
                <Scan className="h-4 w-4" />
              </button>
            )}
            <Button type="submit" aria-label="Search" className="h-9 w-10 rounded-lg p-0">
              <Search className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </form>

      {open && options.length > 0 && (
        <div className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-xl border bg-popover shadow-card-hover">
          <ul id={listboxId} role="listbox" aria-label="Search suggestions" className="max-h-[22rem] overflow-y-auto py-1">
            {!q && searchHistory.length > 0 && (
              <li role="presentation" className="flex items-center justify-between px-4 pb-1 pt-2">
                <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Recent searches</span>
                <button
                  type="button"
                  className="text-xs text-muted-foreground hover:text-foreground hover:underline"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={clearSearchHistory}
                >
                  Clear
                </button>
              </li>
            )}
            {options.map((opt, i) => {
              const isActive = i === active
              const base = `flex cursor-pointer items-center gap-3 px-4 py-2 ${isActive ? "bg-muted" : "hover:bg-muted/60"}`
              const header =
                i === firstProductIndex && opt.kind === "product" ? (
                  <li role="presentation" key={`h-${i}`} className="flex items-center gap-1.5 px-4 pb-1 pt-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    {q ? "Products" : (<><TrendingUp className="h-3 w-3" aria-hidden="true" /> Popular products</>)}
                  </li>
                ) : null

              if (opt.kind === "product") {
                const c = cheapest(opt.product)
                return [
                  header,
                  <li
                    key={opt.product.id}
                    id={optionId(i)}
                    role="option"
                    aria-selected={isActive}
                    className={base}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => choose(opt)}
                    onMouseEnter={() => setActive(i)}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={opt.product.image} alt="" className="h-10 w-10 shrink-0 rounded-md border bg-white object-contain" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium">{opt.product.name}</div>
                      <div className="truncate text-xs text-muted-foreground">
                        {[opt.product.brand, opt.product.size].filter(Boolean).join(" · ")}
                      </div>
                    </div>
                    <div className="shrink-0 text-right text-xs">
                      {c ? (
                        <>
                          <div className="font-semibold text-green-700">€{c.price.toFixed(2)}</div>
                          <div className="text-muted-foreground">{c.store}</div>
                        </>
                      ) : (
                        <span className="text-muted-foreground">No price yet</span>
                      )}
                    </div>
                  </li>,
                ]
              }
              return (
                <li
                  key={`${opt.kind}-${opt.text}`}
                  id={optionId(i)}
                  role="option"
                  aria-selected={isActive}
                  className={`${base} text-sm`}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => choose(opt)}
                  onMouseEnter={() => setActive(i)}
                >
                  {opt.kind === "recent" ? (
                    <Clock className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                  ) : (
                    <Search className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                  )}
                  <span className="flex-1 truncate">
                    {opt.kind === "search" ? <>Search for “<span className="font-medium">{opt.text}</span>”</> : opt.text}
                  </span>
                  <ArrowRight className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                </li>
              )
            })}
          </ul>
        </div>
      )}

      <Sheet open={scannerOpen} onOpenChange={setScannerOpen}>
        <SheetContent side="bottom" className="h-[90vh]">
          <div className="flex h-full flex-col">
            <SheetTitle className="mb-1">Scan barcode</SheetTitle>
            <SheetDescription className="mb-4">Point your camera at the product barcode.</SheetDescription>
            <div className="flex-1">
              <BarcodeScanner onDetected={onBarcode} />
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
