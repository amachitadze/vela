"use client"

import Image from "next/image"
import Link from "next/link"
import { useParams } from "next/navigation"
import { useEffect, useMemo, useState } from "react"
import { ArrowLeft, BookOpen, Clock, ExternalLink, Info, Mail, MapPin, Megaphone, Navigation, Phone, ShoppingCart, Tag } from "lucide-react"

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
  profile: {
    tagline: string; about: string; logoUrl: string | null; coverUrl: string | null; phone: string | null; email: string | null
    website: string | null; address: string | null; city: string | null; hours: Record<string, string | null>
    social: Record<string, string>; features: string[]; demo: boolean
  }
  locations: { id: string; name: string; address: string; city: string | null; phone: string | null; hoursText: string | null; lat: number | null; lng: number | null; demo: boolean }[]
}

const DAYS = [["mon", "Monday"], ["tue", "Tuesday"], ["wed", "Wednesday"], ["thu", "Thursday"], ["fri", "Friday"], ["sat", "Saturday"], ["sun", "Sunday"]] as const
const SOCIAL_LABEL: Record<string, string> = { instagram: "Instagram", facebook: "Facebook", x: "X", youtube: "YouTube", tiktok: "TikTok" }

/** Is the store open right now (Spanish time)? Returns the status and today's hours. */
function openNow(hours: Record<string, string | null>) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Madrid", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date())
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ""
  const key = get("weekday").slice(0, 3).toLowerCase()
  const today = hours[key]
  if (!today) return { open: false, today: null as string | null, known: Object.values(hours).some(Boolean) }
  const [from, to] = today.split("-")
  const now = `${get("hour")}:${get("minute")}`
  return { open: now >= from && now < to, today, known: true }
}

const mapsUrl = (q: string) => `https://www.openstreetmap.org/search?query=${encodeURIComponent(q)}`

function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const r = (d: number) => (d * Math.PI) / 180
  const x = Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lng - a.lng) / 2) ** 2
  return 12742 * Math.asin(Math.sqrt(x))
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
  const [here, setHere] = useState<{ lat: number; lng: number } | null>(null)
  const locate = () =>
    navigator.geolocation?.getCurrentPosition(
      (p) => setHere({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => toast({ title: "Location not shared", description: "Allow location access to sort branches by distance." }),
    )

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
  const status = openNow(data.profile.hours)
  const branches = data.locations
    .map((l) => ({ ...l, km: here && l.lat !== null && l.lng !== null ? distanceKm(here, { lat: l.lat, lng: l.lng }) : null }))
    .sort((x, y) => (x.km ?? 1e9) - (y.km ?? 1e9))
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

      <header className="relative mb-6 overflow-hidden rounded-3xl text-white" style={{ background: `linear-gradient(135deg, ${store.color || "#15803d"}, #052e16)` }}>
        {data.profile.coverUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={data.profile.coverUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />
        )}
        <div className="relative bg-gradient-to-t from-black/70 via-black/30 to-transparent p-6 pt-24 sm:p-8 sm:pt-32">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex items-end gap-4">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white text-2xl font-bold text-green-800 shadow-lg sm:h-24 sm:w-24">
                {data.profile.logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={data.profile.logoUrl} alt={`${store.name} logo`} className="h-full w-full object-contain p-2" />
                ) : (
                  store.name.slice(0, 2).toUpperCase()
                )}
              </div>
              <div>
                <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">{store.name}</h1>
                {data.profile.tagline && <p className="mt-1 text-sm text-white/90 sm:text-base">{data.profile.tagline}</p>}
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                  {status.known && (
                    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-semibold ${status.open ? "bg-green-500/90" : "bg-white/20"}`}>
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      {status.open ? `Open now · ${status.today}` : status.today ? `Closed now · today ${status.today}` : "Closed today"}
                    </span>
                  )}
                  <span className="rounded-full bg-white/20 px-2.5 py-1">{data.offers.length} sale{data.offers.length === 1 ? "" : "s"}</span>
                  <span className="rounded-full bg-white/20 px-2.5 py-1">{mine.length} priced products</span>
                  {data.profile.demo && <DemoBadge label="Sample details" />}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {data.profile.phone && (
                <Button asChild variant="secondary" size="sm">
                  <a href={`tel:${data.profile.phone.replace(/\s/g, "")}`}><Phone className="mr-2 h-4 w-4" aria-hidden="true" />Call</a>
                </Button>
              )}
              {(data.profile.website ?? WEBSITES[store.id]) && (
                <Button asChild variant="secondary" size="sm">
                  <a href={data.profile.website ?? WEBSITES[store.id]} target="_blank" rel="noopener noreferrer">
                    Website <ExternalLink className="ml-2 h-4 w-4" aria-hidden="true" />
                  </a>
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>
      <Tabs defaultValue="offers">
        <TabsList className="mb-6 flex h-auto flex-wrap justify-start">
          <TabsTrigger value="offers">Sales ({data.offers.length})</TabsTrigger>
          <TabsTrigger value="products">Products ({mine.length})</TabsTrigger>
          <TabsTrigger value="posts">Posts ({data.posts.length})</TabsTrigger>
          <TabsTrigger value="magazines">Magazines ({data.magazines.length})</TabsTrigger>
          <TabsTrigger value="about">About and contact</TabsTrigger>
          <TabsTrigger value="branches">Branches ({data.locations.length})</TabsTrigger>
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
        <TabsContent value="about">
          <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
            <Card>
              <CardContent className="space-y-5 p-6">
                <div>
                  <h2 className="mb-2 flex items-center gap-2 text-xl font-semibold"><Info className="h-5 w-5 text-green-600" aria-hidden="true" />About {store.name}</h2>
                  <p className="whitespace-pre-line text-muted-foreground">{data.profile.about || "This store has not added a description yet."}</p>
                </div>
                {data.profile.features.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {data.profile.features.map((x) => (<Badge key={x} variant="outline">{x}</Badge>))}
                  </div>
                )}
                <dl className="grid gap-4 sm:grid-cols-2">
                  {(data.profile.address || data.profile.city) && (
                    <div className="flex gap-2"><MapPin className="mt-0.5 h-5 w-5 shrink-0 text-green-600" aria-hidden="true" />
                      <div><dt className="font-medium">Address</dt><dd className="text-sm text-muted-foreground">{[data.profile.address, data.profile.city].filter(Boolean).join(", ")}</dd></div></div>
                  )}
                  {data.profile.phone && (
                    <div className="flex gap-2"><Phone className="mt-0.5 h-5 w-5 shrink-0 text-green-600" aria-hidden="true" />
                      <div><dt className="font-medium">Phone</dt><dd className="text-sm"><a className="text-green-700 hover:underline" href={`tel:${data.profile.phone.replace(/\s/g, "")}`}>{data.profile.phone}</a></dd></div></div>
                  )}
                  {data.profile.email && (
                    <div className="flex gap-2"><Mail className="mt-0.5 h-5 w-5 shrink-0 text-green-600" aria-hidden="true" />
                      <div><dt className="font-medium">Email</dt><dd className="text-sm"><a className="text-green-700 hover:underline" href={`mailto:${data.profile.email}`}>{data.profile.email}</a></dd></div></div>
                  )}
                </dl>
                {Object.keys(data.profile.social).length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(data.profile.social).map(([k, url]) => (
                      <Button key={k} asChild variant="outline" size="sm">
                        <a href={url} target="_blank" rel="noopener noreferrer">{SOCIAL_LABEL[k] ?? k}</a>
                      </Button>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
            <Card className="h-fit">
              <CardContent className="p-6">
                <h2 className="mb-3 flex items-center gap-2 text-xl font-semibold"><Clock className="h-5 w-5 text-green-600" aria-hidden="true" />Opening hours</h2>
                <table className="w-full text-sm">
                  <tbody>
                    {DAYS.map(([k, label]) => (
                      <tr key={k} className="border-b last:border-0">
                        <th scope="row" className="py-2 text-left font-medium">{label}</th>
                        <td className="py-2 text-right tabular-nums text-muted-foreground">{data.profile.hours[k] ?? "Closed"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="mt-2 text-xs text-muted-foreground">Spanish time.</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="branches">
          {data.locations.length === 0 ? (
            <Empty icon={<MapPin className="h-6 w-6" aria-hidden="true" />} text="No branches listed yet." />
          ) : (
            <div>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm text-muted-foreground">{here ? "Sorted by distance from you." : "Share your location to see the nearest branch first."}</p>
                {!here && (
                  <Button variant="outline" size="sm" onClick={locate}><Navigation className="mr-2 h-4 w-4" aria-hidden="true" />Nearest first</Button>
                )}
              </div>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {branches.map((l) => (
                  <Card key={l.id}>
                    <CardContent className="p-5">
                      <div className="mb-1 flex items-start justify-between gap-2">
                        <h3 className="font-semibold">{store.name} {l.name}</h3>
                        {l.km !== null && <Badge variant="outline">{l.km.toFixed(1)} km</Badge>}
                      </div>
                      <p className="text-sm text-muted-foreground">{l.address}{l.city ? `, ${l.city}` : ""}</p>
                      {l.hoursText && <p className="mt-1 text-sm text-muted-foreground">{l.hoursText}</p>}
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Button asChild variant="outline" size="sm">
                          <a href={mapsUrl(`${store.name} ${l.address} ${l.city ?? ""}`)} target="_blank" rel="noopener noreferrer">Open map</a>
                        </Button>
                        {l.phone && (<Button asChild variant="outline" size="sm"><a href={`tel:${l.phone.replace(/\s/g, "")}`}>Call</a></Button>)}
                        {l.demo && <DemoBadge label="Sample" />}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </TabsContent>
      </Tabs>    </div>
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
