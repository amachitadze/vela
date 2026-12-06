"use client"

import Link from "next/link"
import { useCallback, useEffect, useMemo, useState } from "react"
import { BookOpen, ExternalLink, Megaphone, Trash2 } from "lucide-react"

import ProtectedRoute from "@/components/protected-route"
import PromoShell from "@/components/partner/promo-shell"
import DemoBadge from "@/components/demo-badge"
import ProfileEditor from "@/components/partner/profile-editor"
import { useCatalog } from "@/components/catalog-provider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/components/ui/use-toast"
import { post } from "@/lib/promo-store"
import { useWorkspace } from "@/hooks/use-workspace"

interface Post { id: string; title: string; body: string; createdAt: string; demo: boolean }
interface Magazine { id: string; title: string; validFrom: string; validTo: string; productIds: string[]; demo: boolean }

const NONE = "none"

/** Where a store manages what shoppers see on its public page: posts and weekly magazines. */
export default function StorePageEditor() {
  const { toast } = useToast()
  const { products } = useCatalog()
  const { store } = useWorkspace()
  const storeId = store.toLowerCase()
  const [posts, setPosts] = useState<Post[]>([])
  const [mags, setMags] = useState<Magazine[]>([])
  const [busy, setBusy] = useState(false)

  const [title, setTitle] = useState("")
  const [body, setBody] = useState("")
  const [image, setImage] = useState("")
  const [productId, setProductId] = useState(NONE)

  const [mTitle, setMTitle] = useState("")
  const [from, setFrom] = useState(() => new Date().toISOString().slice(0, 10))
  const [to, setTo] = useState(() => new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10))
  const [cover, setCover] = useState("")
  const [link, setLink] = useState("")
  const [picked, setPicked] = useState<Set<string>>(new Set())

  const priced = useMemo(() => products.filter((p) => p.prices.some((x) => x.store === store && x.price > 0)), [products, store])

  const reload = useCallback(async () => {
    const d = await fetch(`/api/stores/${storeId}`, { cache: "no-store" }).then((r) => r.json()).catch(() => null)
    if (d?.ok) {
      setPosts(d.posts)
      setMags(d.magazines)
    }
  }, [storeId])

  useEffect(() => {
    void reload()
  }, [reload])

  const failed = (reason?: string) =>
    toast({
      title: "Not saved",
      description: reason === "signin" ? "Sign in with a store account to save changes." : reason === "invalid_dates" ? "The end date is before the start date." : "Check the fields (links must start with https://) and try again.",
      variant: "destructive",
    })

  const publishPost = async () => {
    setBusy(true)
    const r = await post({ action: "post.create", storeId, title, body, imageUrl: image.trim() || null, productId: productId === NONE ? null : productId })
    setBusy(false)
    if (!r.ok) return failed(r.reason)
    setTitle(""); setBody(""); setImage(""); setProductId(NONE)
    toast({ title: "Post published", description: "It is now on your store page." })
    void reload()
  }

  const publishMagazine = async () => {
    setBusy(true)
    const r = await post({
      action: "magazine.create", storeId, title: mTitle, validFrom: from, validTo: to,
      coverUrl: cover.trim() || null, linkUrl: link.trim() || null, pages: [], productIds: [...picked],
    })
    setBusy(false)
    if (!r.ok) return failed(r.reason)
    setMTitle(""); setCover(""); setLink(""); setPicked(new Set())
    toast({ title: "Magazine published", description: "Shoppers can open it from your store page." })
    void reload()
  }

  const remove = async (action: "post.delete" | "magazine.delete", id: string) => {
    const r = await post({ action, id })
    if (!r.ok) return failed(r.reason)
    void reload()
  }

  const toggle = (id: string) =>
    setPicked((s) => {
      const n = new Set(s)
      if (n.has(id)) n.delete(id)
      else n.add(id)
      return n
    })

  return (
    <ProtectedRoute>
      <PromoShell
        title="Your store page"
        subtitle="Your own small website on Vela: logo, cover, story, hours, branches, sales, products, posts and your weekly magazine."
        demo={false}
      >
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <Button asChild variant="outline">
            <Link href={`/supermarket/${storeId}`} target="_blank">
              <ExternalLink className="mr-2 h-4 w-4" aria-hidden="true" />
              Open public page
            </Link>
          </Button>
          <p className="text-sm text-muted-foreground">Sales you start under Promote appear there automatically.</p>
        </div>

        <ProfileEditor storeId={storeId} storeName={store} />

        <div className="grid gap-6 xl:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Megaphone className="h-5 w-5 text-green-600" aria-hidden="true" />New post</CardTitle>
              <CardDescription>News, tips or an announcement for your shoppers. Optionally link a product.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2">
                <Label htmlFor="post-title">Title</Label>
                <Input id="post-title" value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="post-body">Text</Label>
                <Textarea id="post-body" rows={4} value={body} maxLength={2000} onChange={(e) => setBody(e.target.value)} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="post-image">Image link (optional)</Label>
                  <Input id="post-image" value={image} placeholder="https://" onChange={(e) => setImage(e.target.value)} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="post-product">Product (optional)</Label>
                  <Select value={productId} onValueChange={setProductId}>
                    <SelectTrigger id="post-product"><SelectValue /></SelectTrigger>
                    <SelectContent className="max-h-72">
                      <SelectItem value={NONE}>No product</SelectItem>
                      {priced.map((p) => (<SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button onClick={publishPost} disabled={busy || !title.trim()} className="w-full">Publish post</Button>
              <ul className="space-y-2 border-t pt-4">
                {posts.length === 0 && <li className="text-sm text-muted-foreground">No posts yet.</li>}
                {posts.map((p) => (
                  <li key={p.id} className="flex items-start justify-between gap-2 text-sm">
                    <span>
                      <span className="font-semibold">{p.title}</span>
                      {p.demo && <span className="ml-2 align-middle"><DemoBadge label="Demo" /></span>}
                      <span className="block text-xs text-muted-foreground">{p.createdAt.slice(0, 10)}</span>
                    </span>
                    <Button variant="ghost" size="sm" onClick={() => remove("post.delete", p.id)} aria-label={`Delete post ${p.title}`}>
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><BookOpen className="h-5 w-5 text-green-600" aria-hidden="true" />New magazine</CardTitle>
              <CardDescription>The weekly leaflet. Add a link to the full PDF and tick the products featured inside.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2">
                <Label htmlFor="mag-title">Title</Label>
                <Input id="mag-title" value={mTitle} maxLength={120} onChange={(e) => setMTitle(e.target.value)} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="mag-from">Valid from</Label>
                  <Input id="mag-from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="mag-to">Valid until</Label>
                  <Input id="mag-to" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="mag-cover">Cover image link (optional)</Label>
                  <Input id="mag-cover" value={cover} placeholder="https://" onChange={(e) => setCover(e.target.value)} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="mag-link">Full magazine link (optional)</Label>
                  <Input id="mag-link" value={link} placeholder="https://" onChange={(e) => setLink(e.target.value)} />
                </div>
              </div>
              <fieldset>
                <legend className="mb-2 text-sm font-medium">Products inside</legend>
                <div className="max-h-40 space-y-1 overflow-auto rounded-xl border p-2">
                  {priced.length === 0 && <p className="p-1 text-sm text-muted-foreground">Add prices in Products first.</p>}
                  {priced.map((p) => (
                    <label key={p.id} className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1 text-sm hover:bg-muted/50">
                      <input type="checkbox" checked={picked.has(p.id)} onChange={() => toggle(p.id)} className="h-4 w-4 accent-green-600" />
                      {p.name}
                    </label>
                  ))}
                </div>
              </fieldset>
              <Button onClick={publishMagazine} disabled={busy || !mTitle.trim()} className="w-full">Publish magazine</Button>
              <ul className="space-y-2 border-t pt-4">
                {mags.length === 0 && <li className="text-sm text-muted-foreground">No magazines yet.</li>}
                {mags.map((m) => (
                  <li key={m.id} className="flex items-start justify-between gap-2 text-sm">
                    <span>
                      <span className="font-semibold">{m.title}</span>
                      {m.demo && <span className="ml-2 align-middle"><DemoBadge label="Demo" /></span>}
                      <span className="block text-xs text-muted-foreground">{m.validFrom} to {m.validTo} · {m.productIds.length} products</span>
                    </span>
                    <Button variant="ghost" size="sm" onClick={() => remove("magazine.delete", m.id)} aria-label={`Delete magazine ${m.title}`}>
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </PromoShell>
    </ProtectedRoute>
  )
}
