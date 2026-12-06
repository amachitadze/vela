"use client"

import Image from "next/image"
import Link from "next/link"
import { useParams } from "next/navigation"
import { useEffect, useMemo, useState } from "react"
import { ArrowLeft, BookOpen, ExternalLink, Megaphone, ShoppingCart, Tag } from "lucide-react"

import DemoBadge from "@/components/demo-badge"
import { useCatalog } from "@/components/catalog-provider"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useToast } from "@/components/ui/use-toast"
import { useAppStore } from "@/lib/store"
import type { CatalogProduct } from "@/lib/catalog"

interface PageData {
  store: { id: string; name: string; color: string }
  posts: { id: string; title: string; body: string; imageUrl: string | null; productId: string | null; demo: boolean; createdAt: string }[]
  magazines: {
    id: string; title: string; validFrom: string; validTo: string; coverUrl: string | null; linkUrl: string | null
    productIds: string[]; demo: boolean
  }[]
  offers: { id: string; productId: string; productName: string; percent: number; oldPrice: number; newPrice: number; endsAt: string }[]
  ads: { id: string; productId: string | null; productQuery: string; offerText: string }[]
}

const WEBSITES: Record<string, string> = {
  mercadona: "https://www.mercadona.es",
  lidl: "https://www.lidl.es",
  carrefour: "https://www.carrefour.es",
  dia: "https://www.dia.es",
  alcampo: "https://www.alcampo.es",
}

const eur = (n: number) => `€${n.toFixed(2)}`
const today = () => new Date().toISOString().slice(0, 10)

function daysLeft(iso: string) {
  return Math.max(0, Math.ceil((new Date(iso).getTime() - Date.now()) / 864e5))
}

/** A store's own page: current sales, products, posts and its weekly magazine, all kept up to date by the store. */
export default function SupermarketPage() {
  const { id } = useParams<{ id: string }>()
  const { toast } = useToast()
  const { products } = useCatalog()
  const { addToShoppingList } = useAppStore()
  const [data, setData] = useState<PageData | null | undefined>(undefined)

  useEffect(() => {
    fetch(`/api/stores/${id}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setData(d?.ok ? d : null))
      .catch(() => setData(null))
  }, [id])

  const byId = useMemo(() => new Map(products.map((p) => [p.id, p])), [products])

  if (data === undefined) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="h-48 w-full rounded-3xl" />
      </div>
    )
  }

  if (data === null) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold">Supermarket not found</h1>
        <Link href="/markets" className="text-green-600 hover:underline">
          Return to markets
        </Link>
      </div>
    )
  }

  const { store } = data
  const mine = products.filter((p) => p.prices.some((x) => x.store === store.name && x.price > 0))
  const priceAt = (p: CatalogProduct) => p.prices.find((x) => x.store === store.name)
  const add = (p: CatalogProduct) => {
    addToShoppingList(p as any, 1, store.name)
    toast({ title: "Added to shopping list", description: `${p.name} from ${store.name}.` })
  }

  return (
    <div className="container mx-auto px-4 py-6 sm:py-8">
      <Link href="/markets" className="mb-4 inline-flex items-center text-muted-foreground hover:text-foreground">
        <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" />
        Back to markets
      </Link>

      <header className="mb-6 overflow-hidden rounded-3xl p-6 text-white sm:p-8" style={{ background: `linear-gradient(135deg, ${store.color || "#15803d"}, #052e16)` }}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">{store.name}</h1>
            <p className="mt-1 text-sm text-white/85 sm:text-base">
              {data.offers.length} sale{data.offers.length === 1 ? "" : "s"} now · {mine.length} priced products · {data.magazines.filter((m) => m.validTo >= today()).length} magazine(s)
            </p>
          </div>
          {WEBSITES[store.id] && (
            <Button asChild variant="secondary">
              <a href={WEBSITES[store.id]} target="_blank" rel="noopener noreferrer">
                Official website <ExternalLink className="ml-2 h-4 w-4" aria-hidden="true" />
              </a>
            </Button>
          )}
        </div>
      </header>

      <Tabs defaultValue="offers">
        <TabsList className="mb-6 flex h-auto flex-wrap justify-start">
          <TabsTrigger value="offers">Sales ({data.offers.length})</TabsTrigger>
          <TabsTrigger value="products">Products ({mine.length})</TabsTrigger>
          <TabsTrigger value="posts">Posts ({data.posts.length})</TabsTrigger>
          <TabsTrigger value="magazines">Magazines ({data.magazines.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="offers">
          {data.offers.length === 0 ? (
            <Empty icon={<Tag className="h-6 w-6" aria-hidden="true" />} text="No sales running right now. Check back soon." />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {data.offers.map((o) => {
                const p = byId.get(o.productId)
                return (
                  <Card key={o.id} className="overflow-hidden">
                    <CardContent className="p-4">
                      <div className="mb-3 flex items-center justify-between">
                        <Badge className="bg-green-600 hover:bg-green-700">{o.percent}% OFF</Badge>
                        <span className="text-xs text-muted-foreground">{daysLeft(o.endsAt)} day(s) left</span>
                      </div>
                      <h3 className="mb-1 font-semibold">
                        <Link href={`/product/${o.productId}`} className="hover:text-green-700">{o.productName}</Link>
                      </h3>
                      <p className="mb-4">
                        <span className="text-lg font-bold text-green-700">{eur(o.newPrice)}</span>
                        <span className="ml-2 text-sm text-muted-foreground line-through">{eur(o.oldPrice)}</span>
                      </p>
                      {p && (
                        <Button className="w-full" onClick={() => add(p)}>
                          <ShoppingCart className="mr-2 h-4 w-4" aria-hidden="true" />
                          Add to list
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="products">
          {mine.length === 0 ? (
            <Empty icon={<ShoppingCart className="h-6 w-6" aria-hidden="true" />} text={`${store.name} has not added prices yet.`} />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {mine.map((p) => {
                const pr = priceAt(p)!
                return (
                  <Card key={p.id}>
                    <CardContent className="flex items-center gap-4 p-4">
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-white ring-1 ring-border/60">
                        <Image src={p.image || "/placeholder.svg"} alt="" fill sizes="64px" className="object-contain p-1" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate font-medium">
                          <Link href={`/product/${p.id}`} className="hover:text-green-700">{p.name}</Link>
                        </h3>
                        <p className="font-bold text-green-700">{eur(pr.price)}</p>
                      </div>
                      <Button size="sm" variant="outline" onClick={() => add(p)} aria-label={`Add ${p.name} to list`}>
                        <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="posts">
          {data.posts.length === 0 ? (
            <Empty icon={<Megaphone className="h-6 w-6" aria-hidden="true" />} text="No posts yet." />
          ) : (
            <div className="mx-auto max-w-2xl space-y-4">
              {data.posts.map((p) => {
                const prod = p.productId ? byId.get(p.productId) : undefined
                return (
                  <Card key={p.id}>
                    <CardContent className="p-5">
                      <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <span className="font-semibold text-foreground">{store.name}</span>
                        <span>{p.createdAt.slice(0, 10)}</span>
                        {p.demo && <DemoBadge label="Demo" />}
                      </div>
                      <h3 className="mb-1 text-lg font-bold">{p.title}</h3>
                      {p.body && <p className="whitespace-pre-line text-sm text-muted-foreground">{p.body}</p>}
                      {p.imageUrl && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={p.imageUrl} alt="" className="mt-3 max-h-72 w-full rounded-xl object-cover" loading="lazy" />
                      )}
                      {prod && (
                        <Link href={`/product/${prod.id}`} className="mt-3 inline-block text-sm font-semibold text-green-700 hover:underline">
                          See {prod.name} →
                        </Link>
                      )}
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="magazines">
          {data.magazines.length === 0 ? (
            <Empty icon={<BookOpen className="h-6 w-6" aria-hidden="true" />} text="No magazines yet." />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {data.magazines.map((m) => {
                const state = m.validTo < today() ? "Expired" : m.validFrom > today() ? "Coming soon" : "Current"
                const inside = m.productIds.map((pid) => byId.get(pid)).filter(Boolean) as CatalogProduct[]
                return (
                  <Card key={m.id} className={state === "Expired" ? "opacity-70" : ""}>
                    <CardContent className="p-5">
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <Badge variant={state === "Current" ? "default" : "outline"}>{state}</Badge>
                        {m.demo && <DemoBadge label="Demo" />}
                      </div>
                      {m.coverUrl && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={m.coverUrl} alt="" className="mb-3 max-h-56 w-full rounded-xl object-cover" loading="lazy" />
                      )}
                      <h3 className="text-lg font-bold">{m.title}</h3>
                      <p className="mb-3 text-sm text-muted-foreground">Valid {m.validFrom} to {m.validTo}</p>
                      {inside.length > 0 && (
                        <ul className="mb-3 space-y-1 text-sm">
                          {inside.slice(0, 6).map((p) => {
                            const pr = priceAt(p)
                            return (
                              <li key={p.id} className="flex justify-between gap-2">
                                <Link href={`/product/${p.id}`} className="truncate hover:text-green-700">{p.name}</Link>
                                {pr && <span className="font-semibold tabular-nums">{eur(pr.price)}</span>}
                              </li>
                            )
                          })}
                        </ul>
                      )}
                      {m.linkUrl && (
                        <Button asChild variant="outline" size="sm">
                          <a href={m.linkUrl} target="_blank" rel="noopener noreferrer">
                            Open full magazine <ExternalLink className="ml-2 h-4 w-4" aria-hidden="true" />
                          </a>
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}

function Empty({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="rounded-3xl border border-dashed bg-white px-6 py-12 text-center text-muted-foreground">
      <div className="mx-auto mb-2 flex justify-center">{icon}</div>
      {text}
    </div>
  )
}
