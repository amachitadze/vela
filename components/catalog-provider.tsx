"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import { catalog as demoCatalog, type CatalogProduct } from "@/lib/catalog"

interface CatalogState {
  products: CatalogProduct[]
  /** "database" = live products/prices from the admin area; "demo" = built-in fallback */
  source: "loading" | "database" | "demo"
}

const CatalogContext = createContext<CatalogState>({ products: demoCatalog, source: "loading" })

// Nutri-Score drives the product health score until a real score source exists
const SCORE: Record<string, number> = { a: 90, b: 75, c: 55, d: 35, e: 15 }

function fromApi(p: any): CatalogProduct {
  const n = p.nutrition ?? {}
  return {
    id: p.id,
    name: p.name,
    image: p.imageUrl || "/placeholder.svg",
    category: p.category,
    description: p.description || [p.brand, p.size].filter(Boolean).join(" · "),
    barcode: p.barcode || "",
    brand: p.brand || undefined,
    size: p.size || "",
    prices: (p.prices as any[]).map((r) => ({
      store: r.store,
      price: Number(r.price),
      originalPrice: r.originalPrice != null ? Number(r.originalPrice) : undefined,
      updatedAt: r.updatedAt ?? undefined,
      source: r.source || undefined,
    })),
    nutritionInfo: {
      calories: Number(n.calories ?? 0),
      fat: Number(n.fat ?? 0),
      carbs: Number(n.carbs ?? 0),
      protein: Number(n.protein ?? 0),
      salt: Number(n.salt ?? 0),
    },
    // Open Food Facts marks allergens as _word_; show plain text
    ingredients: p.ingredients ? String(p.ingredients).replace(/_([^_]+)_/g, "$1") : "Not available",
    allergens: p.allergens || "Not available",
    yukaScore: p.nutriscore ? SCORE[p.nutriscore] ?? 50 : 50,
    nutriscore: p.nutriscore || undefined,
    reviews: [],
    averageRating: 0,
  }
}

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<CatalogState>({ products: demoCatalog, source: "loading" })

  useEffect(() => {
    let cancelled = false
    fetch("/api/catalog")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => {
        if (cancelled) return
        const products = (d.products ?? []).map(fromApi)
        setState(products.length ? { products, source: "database" } : { products: demoCatalog, source: "demo" })
      })
      .catch(() => !cancelled && setState({ products: demoCatalog, source: "demo" }))
    return () => {
      cancelled = true
    }
  }, [])

  return <CatalogContext.Provider value={state}>{children}</CatalogContext.Provider>
}

export function useCatalog() {
  return useContext(CatalogContext)
}
