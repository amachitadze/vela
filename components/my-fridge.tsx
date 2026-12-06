"use client"

import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useMemo, useState } from "react"
import { Plus, Refrigerator, ShoppingCart, X, Zap } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { useToast } from "@/components/ui/use-toast"
import { useCatalog } from "@/components/catalog-provider"
import { lowestPrice, type CatalogProduct } from "@/lib/catalog"
import { ingredientFor, type RecipeSummary } from "@/lib/recipes"
import { useAppStore } from "@/lib/store"

/** UI label → TheMealDB ingredient key. */
const COMMON: { label: string; key: string }[] = [
  { label: "Olive Oil", key: "olive_oil" },
  { label: "Pasta", key: "pasta" },
  { label: "Rice", key: "rice" },
  { label: "Eggs", key: "eggs" },
  { label: "Chicken", key: "chicken" },
  { label: "Beef", key: "beef" },
  { label: "Pork", key: "pork" },
  { label: "Tomatoes", key: "tomatoes" },
  { label: "Onion", key: "onion" },
  { label: "Garlic", key: "garlic" },
  { label: "Potatoes", key: "potatoes" },
  { label: "Carrots", key: "carrots" },
  { label: "Bell Pepper", key: "red_pepper" },
  { label: "Spinach", key: "spinach" },
  { label: "Cheese", key: "cheese" },
  { label: "Milk", key: "milk" },
  { label: "Butter", key: "butter" },
  { label: "Yogurt", key: "yogurt" },
  { label: "Bread", key: "bread" },
  { label: "Flour", key: "flour" },
  { label: "Lemon", key: "lemon" },
  { label: "Chickpeas", key: "chickpeas" },
]

const STAPLES = new Set(["salt", "water", "pepper", "black pepper", "ice", "sea salt", "salt and pepper"])
const MAX_QUERY = 10
const STORAGE_KEY = "vela-fridge"

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/[^a-z ]/g, "")
    .trim()
    .replace(/s$/, "")

const toKey = (label: string) => label.trim().toLowerCase().replace(/[^a-z]+/g, "_").replace(/^_|_$/g, "")
const pretty = (key: string) => key.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase())
const eur = (n: number) => `€${n.toFixed(2)}`

/** Cheapest catalog product for an ingredient name, or null. */
function productFor(name: string, catalog: CatalogProduct[]): CatalogProduct | null {
  const ing = ingredientFor(name)
  if (!ing) return null
  let best: CatalogProduct | null = null
  for (const p of catalog) {
    if (!p.prices.length || ingredientFor(p.name) !== ing) continue
    if (!best || lowestPrice(p) < lowestPrice(best)) best = p
  }
  return best
}

interface Analysed {
  recipe: RecipeSummary
  total: number
  have: number
  missing: string[]
  buyable: { name: string; product: CatalogProduct }[]
  cost: number
}

/**
 * "My Fridge": pick what you have, get real recipes ranked by how little is missing,
 * and buy the missing ingredients (at the cheapest prices) in one click.
 */
export default function MyFridge() {
  const router = useRouter()
  const { toast } = useToast()
  const { addToShoppingList } = useAppStore()
  const { products: catalog } = useCatalog()

  const [fridge, setFridge] = useState<string[]>([]) // ingredient keys
  const [text, setText] = useState("")
  const [recipes, setRecipes] = useState<RecipeSummary[] | null>(null)
  const [loading, setLoading] = useState(false)
  const [ready, setReady] = useState(false)

  // Remember the fridge between visits
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]")
      if (Array.isArray(saved)) setFridge(saved.filter((k) => typeof k === "string").slice(0, 30))
    } catch {}
    setReady(true)
  }, [])
  useEffect(() => {
    if (!ready) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fridge))
    } catch {}
  }, [fridge, ready])

  // Deep link from the menu: /blog?myfridge=true
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("myfridge") === "true") {
      document.getElementById("my-fridge")?.scrollIntoView({ behavior: "smooth", block: "start" })
    }
  }, [])

  // Most recently added items are the ones sent to the recipe search
  const query = useMemo(() => fridge.slice(-MAX_QUERY), [fridge])
  const queryKey = query.join(",")

  useEffect(() => {
    if (!ready) return
    if (!queryKey) {
      setRecipes(null)
      return
    }
    setLoading(true)
    const ctl = new AbortController()
    const timer = setTimeout(() => {
      fetch(`/api/recipes?ingredients=${encodeURIComponent(queryKey)}`, { signal: ctl.signal })
        .then((r) => (r.ok ? r.json() : { recipes: [] }))
        .then((d) => setRecipes(d.recipes ?? []))
        .catch((e) => {
          if (e?.name !== "AbortError") setRecipes([])
        })
        .finally(() => setLoading(false))
    }, 350)
    return () => {
      clearTimeout(timer)
      ctl.abort()
    }
  }, [queryKey, ready])

  const analysed: Analysed[] = useMemo(() => {
    if (!recipes) return []
    const fridgeWords = new Set(fridge.flatMap((k) => norm(k).split(" ").filter((w) => w.length > 2)))
    return recipes
      .map((recipe) => {
        const have = new Set(recipe.matched.map(norm))
        const names = (recipe.ingredientNames ?? []).filter((n) => !STAPLES.has(n.toLowerCase().trim()))
        // "Vine Tomatoes" counts as covered by "tomatoes" in the fridge
        const covered = (n: string) =>
          have.has(norm(n)) || norm(n).split(" ").some((w) => w.length > 2 && fridgeWords.has(w.replace(/s$/, "")))
        const missing = names.filter((n) => !covered(n))
        const buyable: Analysed["buyable"] = []
        const seen = new Set<string>()
        for (const n of missing) {
          const product = productFor(n, catalog)
          if (product && !seen.has(product.id)) {
            seen.add(product.id)
            buyable.push({ name: n, product })
          }
        }
        return {
          recipe,
          total: names.length || recipe.ingredientCount || 0,
          have: Math.max(0, (names.length || recipe.ingredientCount || 0) - missing.length),
          missing,
          buyable,
          cost: buyable.reduce((s, b) => s + lowestPrice(b.product), 0),
        }
      })
      .sort((a, b) => a.missing.length - b.missing.length || b.have - a.have)
  }, [recipes, catalog, fridge])

  const add = (label: string) => {
    const key = toKey(label)
    if (!/^[a-z_]{2,40}$/.test(key)) return
    setFridge((f) => (f.includes(key) ? f : [...f, key]))
  }
  const remove = (key: string) => setFridge((f) => f.filter((k) => k !== key))

  const submitText = () => {
    text
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .forEach(add)
    setText("")
  }

  const buyMissing = (a: Analysed) => {
    if (a.buyable.length === 0) {
      toast({ title: "Nothing to buy yet", description: "We don't have prices for these ingredients yet." })
      return
    }
    a.buyable.forEach((b) => {
      const cheapest = b.product.prices.reduce((x, y) => (y.price < x.price ? y : x))
      addToShoppingList(b.product as any, 1, cheapest.store)
    })
    router.push("/list")
  }

  const suggestions = COMMON.filter((c) => !fridge.includes(c.key))

  return (
    <section id="my-fridge" aria-labelledby="my-fridge-title" className="mb-10 scroll-mt-24">
      <div className="rounded-3xl border border-border/70 bg-white p-5 shadow-card sm:p-7">
        <div className="mb-4 flex items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-green-600 text-white shadow-primary-glow">
            <Refrigerator className="h-6 w-6" aria-hidden="true" />
          </span>
          <div>
            <h2 id="my-fridge-title" className="text-xl font-bold sm:text-2xl">
              What's in your fridge?
            </h2>
            <p className="text-sm text-muted-foreground">
              Add what you have. We'll find recipes, show what's missing and price it at the cheapest store.
            </p>
          </div>
        </div>

        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            submitText()
          }}
        >
          <Input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type an ingredient, e.g. chicken, rice"
            aria-label="Add an ingredient"
            className="h-11"
          />
          <Button type="submit" className="h-11 shrink-0">
            <Plus className="mr-1 h-4 w-4" aria-hidden="true" />
            Add
          </Button>
        </form>

        {fridge.length > 0 && (
          <div className="mt-4">
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-sm font-semibold">In your fridge ({fridge.length})</h3>
              <button type="button" onClick={() => setFridge([])} className="text-xs font-medium text-muted-foreground hover:text-foreground">
                Empty fridge
              </button>
            </div>
            <ul className="flex flex-wrap gap-2">
              {fridge.map((k) => (
                <li key={k}>
                  <button
                    type="button"
                    onClick={() => remove(k)}
                    aria-label={`Remove ${pretty(k)}`}
                    className="inline-flex items-center gap-1 rounded-full bg-green-100 px-3 py-1.5 text-sm font-medium text-green-800 transition-colors hover:bg-green-200"
                  >
                    {pretty(k)}
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
            {fridge.length > MAX_QUERY && (
              <p className="mt-2 text-xs text-muted-foreground">Matching uses your {MAX_QUERY} most recently added items.</p>
            )}
          </div>
        )}

        {suggestions.length > 0 && (
          <div className="mt-4 border-t pt-4">
            <h3 className="mb-2 text-sm font-semibold text-muted-foreground">Quick add</h3>
            <div className="flex flex-wrap gap-2">
              {suggestions.map((c) => (
                <button
                  key={c.key}
                  type="button"
                  onClick={() => add(c.label)}
                  className="rounded-full border bg-white px-3 py-1.5 text-sm transition-colors hover:border-green-300 hover:bg-green-50"
                >
                  + {c.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {fridge.length > 0 && (
        <div className="mt-6" aria-live="polite">
          <h3 className="mb-4 text-lg font-bold">
            {loading ? "Finding recipes…" : analysed.length ? "Recipes you can make" : "No recipes found for these items"}
          </h3>

          {loading && !recipes && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-72 rounded-3xl" />
              ))}
            </div>
          )}

          {analysed.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {analysed.map((a) => {
                const pct = a.total ? Math.round((a.have / a.total) * 100) : 0
                const complete = a.missing.length === 0
                return (
                  <article key={a.recipe.id} className="flex flex-col overflow-hidden rounded-3xl border border-border/70 bg-white shadow-card">
                    <Link href={`/blog/recipes/${a.recipe.id}`} className="relative block aspect-[16/10] bg-muted">
                      <Image src={a.recipe.image} alt="" fill sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="object-cover" />
                      <Badge className={`absolute left-3 top-3 ${complete ? "bg-green-600 text-white" : "bg-white text-foreground"}`}>
                        {complete ? "You have everything" : `${a.missing.length} missing`}
                      </Badge>
                    </Link>
                    <div className="flex flex-1 flex-col p-4">
                      <Link href={`/blog/recipes/${a.recipe.id}`} className="font-semibold leading-snug hover:text-green-700">
                        {a.recipe.title}
                      </Link>

                      <div className="mt-3" role="img" aria-label={`You have ${a.have} of ${a.total} ingredients`}>
                        <div className="mb-1 flex justify-between text-xs text-muted-foreground">
                          <span>
                            You have {a.have} of {a.total}
                          </span>
                          <span>{pct}%</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-green-100">
                          <div className="h-full rounded-full bg-green-600" style={{ width: `${pct}%` }} />
                        </div>
                      </div>

                      {a.missing.length > 0 && (
                        <p className="mt-3 text-sm text-muted-foreground">
                          <span className="font-medium text-foreground">Missing: </span>
                          {a.missing.slice(0, 5).join(", ")}
                          {a.missing.length > 5 && ` +${a.missing.length - 5} more`}
                        </p>
                      )}

                      <div className="mt-auto pt-4">
                        {a.missing.length > 0 ? (
                          <>
                            <p className="mb-2 text-sm">
                              {a.buyable.length > 0 ? (
                                <>
                                  Buy {a.buyable.length} of {a.missing.length} for <strong className="text-green-700">{eur(a.cost)}</strong>
                                </>
                              ) : (
                                <span className="text-muted-foreground">No prices for the missing items yet</span>
                              )}
                            </p>
                            <Button className="w-full" onClick={() => buyMissing(a)} disabled={a.buyable.length === 0}>
                              <Zap className="mr-2 h-4 w-4" aria-hidden="true" />
                              Buy missing items
                            </Button>
                          </>
                        ) : (
                          <Button asChild variant="outline" className="w-full">
                            <Link href={`/blog/recipes/${a.recipe.id}`}>
                              <ShoppingCart className="mr-2 h-4 w-4" aria-hidden="true" />
                              Start cooking
                            </Link>
                          </Button>
                        )}
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </div>
      )}
    </section>
  )
}
