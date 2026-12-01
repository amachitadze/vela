"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { Check, Loader2, Plus, Search, ScanBarcode, Store as StoreIcon, Table2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Skeleton } from "@/components/ui/skeleton"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { useToast } from "@/components/ui/use-toast"

export interface AdminUser {
  userId: string
  email: string
  name: string
  role: "super_admin" | "partner"
  storeId: string | null
}

interface PriceRow {
  storeId: string
  store: string
  price: number | null
  originalPrice: number | null
  inStock: boolean
  source: string
  updatedAt: string | null
}

interface AdminProduct {
  id: string
  barcode: string | null
  name: string
  brand: string | null
  category: string
  size: string | null
  imageUrl: string | null
  prices: PriceRow[]
}

const CATEGORIES = [
  "fruits", "vegetables", "meat", "fish", "dairy", "bakery", "drinks", "eggs", "wine", "oils", "pantry", "snacks",
]

const label = (c: string) => c.charAt(0).toUpperCase() + c.slice(1)

function sourceText(row: PriceRow) {
  if (row.price === null) return "No price yet"
  const when = row.updatedAt ? new Date(row.updatedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : ""
  const who = row.source === "open_prices" ? "Open Prices" : row.source === "admin" ? "Super admin" : row.source === "partner" ? "Store" : ""
  return [who, when].filter(Boolean).join(" · ")
}

interface Draft {
  price: string
  originalPrice: string
  inStock: boolean
}

const toDraft = (r: PriceRow | undefined): Draft => ({
  price: r?.price != null ? r.price.toFixed(2) : "",
  originalPrice: r?.originalPrice != null ? r.originalPrice.toFixed(2) : "",
  inStock: r?.inStock ?? true,
})

export function useAdminUser() {
  const [user, setUser] = useState<AdminUser | null | undefined>(undefined)
  useEffect(() => {
    fetch("/api/auth/admin-me")
      .then((r) => (r.ok ? r.json() : { user: null }))
      .then((d) => setUser(d.user ?? null))
      .catch(() => setUser(null))
  }, [])
  return user
}

export function AdminSignInNotice() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Sign in to manage prices</CardTitle>
        <CardDescription>
          Price management needs a Super Admin or store Partner account. Demo shopper accounts can&apos;t change data.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button asChild>
          <Link href="/login">Sign in</Link>
        </Button>
      </CardContent>
    </Card>
  )
}

export default function PriceManager({ user }: { user: AdminUser }) {
  const { toast } = useToast()
  const [products, setProducts] = useState<AdminProduct[] | null>(null)
  const [storeId, setStoreId] = useState<string>(user.storeId ?? "")
  const [view, setView] = useState<"edit" | "matrix">("edit")
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState("all")
  const [missingOnly, setMissingOnly] = useState(false)
  const [drafts, setDrafts] = useState<Record<string, Draft>>({})
  const [saving, setSaving] = useState<Record<string, boolean>>({})

  const isSuper = user.role === "super_admin"

  const load = useCallback(async () => {
    const r = await fetch("/api/admin/products", { cache: "no-store" })
    if (!r.ok) {
      setProducts([])
      return
    }
    const d = await r.json()
    setProducts(d.products)
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const stores = useMemo(() => {
    const first = products?.[0]?.prices ?? []
    return first.map((p) => ({ id: p.storeId, name: p.store }))
  }, [products])

  // Super admin starts on the first store
  useEffect(() => {
    if (!storeId && stores.length) setStoreId(stores[0].id)
  }, [stores, storeId])

  const storeName = stores.find((s) => s.id === storeId)?.name ?? storeId

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return (products ?? []).filter((p) => {
      if (category !== "all" && p.category !== category) return false
      if (q && !`${p.name} ${p.brand ?? ""} ${p.barcode ?? ""}`.toLowerCase().includes(q)) return false
      if (missingOnly && p.prices.find((r) => r.storeId === storeId)?.price != null) return false
      return true
    })
  }, [products, query, category, missingOnly, storeId])

  const priced = (products ?? []).filter((p) => p.prices.find((r) => r.storeId === storeId)?.price != null).length

  const draftFor = (p: AdminProduct) => drafts[p.id] ?? toDraft(p.prices.find((r) => r.storeId === storeId))
  const setDraft = (id: string, patch: Partial<Draft>, base: Draft) =>
    setDrafts((d) => ({ ...d, [id]: { ...(d[id] ?? base), ...patch } }))

  // Changing store discards unsaved edits for the previous one
  useEffect(() => setDrafts({}), [storeId])

  async function save(p: AdminProduct) {
    const draft = draftFor(p)
    const price = draft.price.trim() === "" ? null : Number(draft.price.replace(",", "."))
    const originalPrice = draft.originalPrice.trim() === "" ? null : Number(draft.originalPrice.replace(",", "."))
    if ((price !== null && (Number.isNaN(price) || price < 0)) || (originalPrice !== null && Number.isNaN(originalPrice))) {
      toast({ title: "Check the price", description: "Use numbers like 2.49", variant: "destructive" })
      return
    }
    if (price !== null && originalPrice !== null && originalPrice <= price) {
      toast({ title: "Check the offer", description: "The original price must be higher than the price.", variant: "destructive" })
      return
    }
    setSaving((s) => ({ ...s, [p.id]: true }))
    const r = await fetch("/api/admin/prices", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: p.id, storeId, price, originalPrice, inStock: draft.inStock }),
    })
    setSaving((s) => ({ ...s, [p.id]: false }))
    if (!r.ok) {
      toast({ title: "Not saved", description: r.status === 403 ? "You can only edit your own store." : "Please try again.", variant: "destructive" })
      return
    }
    setProducts((all) =>
      (all ?? []).map((x) =>
        x.id !== p.id
          ? x
          : {
              ...x,
              prices: x.prices.map((row) =>
                row.storeId !== storeId
                  ? row
                  : { ...row, price, originalPrice, inStock: draft.inStock, source: isSuper ? "admin" : "partner", updatedAt: new Date().toISOString() },
              ),
            },
      ),
    )
    setDrafts((d) => {
      const { [p.id]: _, ...rest } = d
      return rest
    })
    toast({ title: "Price saved", description: `${p.name} · ${storeName}` })
  }

  if (products === null) {
    return (
      <div className="space-y-3" aria-busy="true">
        <Skeleton className="h-24 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="gap-4 md:flex-row md:items-center md:justify-between md:space-y-0">
          <div>
            <CardTitle className="flex items-center gap-2">
              <StoreIcon className="h-5 w-5 text-green-700" aria-hidden="true" />
              {isSuper ? "All stores" : storeName}
            </CardTitle>
            <CardDescription>
              {isSuper
                ? "Super admin: you can view and edit every store's prices."
                : "Set your store's prices. Shoppers see them immediately."}{" "}
              {view === "edit" && `${priced} of ${products.length} products priced at ${storeName}.`}
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {isSuper && (
              <>
                <Select value={storeId} onValueChange={setStoreId}>
                  <SelectTrigger className="w-[170px]" aria-label="Store">
                    <SelectValue placeholder="Store" />
                  </SelectTrigger>
                  <SelectContent>
                    {stores.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button variant="outline" onClick={() => setView(view === "edit" ? "matrix" : "edit")}>
                  <Table2 className="mr-2 h-4 w-4" />
                  {view === "edit" ? "Compare all stores" : "Edit prices"}
                </Button>
              </>
            )}
            <AddProductDialog onCreated={load} />
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, brand or barcode"
              aria-label="Search products"
              className="pl-9"
            />
          </div>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="w-full md:w-[170px]" aria-label="Category">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {label(c)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {view === "edit" && (
            <label className="flex items-center gap-2 text-sm">
              <Switch checked={missingOnly} onCheckedChange={setMissingOnly} />
              Missing price only
            </label>
          )}
        </CardContent>
      </Card>

      {view === "matrix" ? (
        <PriceMatrix products={filtered} stores={stores} onPick={(id) => { setStoreId(id); setView("edit") }} />
      ) : filtered.length === 0 ? (
        <p className="py-10 text-center text-muted-foreground">No products match these filters.</p>
      ) : (
        <div className="space-y-3">
          {filtered.map((p) => {
            const row = p.prices.find((r) => r.storeId === storeId)
            const base = toDraft(row)
            const draft = draftFor(p)
            const dirty =
              draft.price !== base.price || draft.originalPrice !== base.originalPrice || draft.inStock !== base.inStock
            return (
              <Card key={p.id}>
                <CardContent className="flex flex-col gap-4 p-4 md:flex-row md:items-center">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.imageUrl || "/placeholder.svg"}
                      alt=""
                      className="h-14 w-14 shrink-0 rounded-lg border bg-white object-contain"
                      loading="lazy"
                    />
                    <div className="min-w-0">
                      <div className="truncate font-medium">{p.name}</div>
                      <div className="truncate text-xs text-muted-foreground">
                        {[p.brand, p.size, label(p.category)].filter(Boolean).join(" · ")}
                      </div>
                      <div className="mt-1 text-xs text-muted-foreground">{row ? sourceText(row) : ""}</div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-[110px_110px_auto_auto] sm:items-end">
                    <div>
                      <Label htmlFor={`price-${p.id}`} className="text-xs">
                        Price (€)
                      </Label>
                      <Input
                        id={`price-${p.id}`}
                        inputMode="decimal"
                        value={draft.price}
                        placeholder="—"
                        onChange={(e) => setDraft(p.id, { price: e.target.value }, base)}
                      />
                    </div>
                    <div>
                      <Label htmlFor={`orig-${p.id}`} className="text-xs">
                        Before offer (€)
                      </Label>
                      <Input
                        id={`orig-${p.id}`}
                        inputMode="decimal"
                        value={draft.originalPrice}
                        placeholder="optional"
                        onChange={(e) => setDraft(p.id, { originalPrice: e.target.value }, base)}
                      />
                    </div>
                    <label className="flex h-10 items-center gap-2 text-sm">
                      <Switch
                        checked={draft.inStock}
                        onCheckedChange={(v) => setDraft(p.id, { inStock: v }, base)}
                        aria-label={`${p.name} in stock`}
                      />
                      In stock
                    </label>
                    <Button
                      onClick={() => save(p)}
                      disabled={!dirty || saving[p.id]}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      {saving[p.id] ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                      Save
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}

function PriceMatrix({
  products,
  stores,
  onPick,
}: {
  products: AdminProduct[]
  stores: { id: string; name: string }[]
  onPick: (storeId: string) => void
}) {
  return (
    <Card>
      <CardContent className="overflow-x-auto p-0">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b bg-muted/40 text-left">
              <th className="p-3 font-medium">Product</th>
              {stores.map((s) => (
                <th key={s.id} className="p-3 font-medium">
                  <button className="rounded hover:underline" onClick={() => onPick(s.id)}>
                    {s.name}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {products.map((p) => {
              const vals = p.prices.map((r) => r.price).filter((v): v is number => v !== null)
              const min = vals.length ? Math.min(...vals) : null
              return (
                <tr key={p.id} className="border-b last:border-0">
                  <td className="p-3">
                    <div className="font-medium">{p.name}</div>
                    <div className="text-xs text-muted-foreground">{[p.brand, p.size].filter(Boolean).join(" · ")}</div>
                  </td>
                  {stores.map((s) => {
                    const r = p.prices.find((x) => x.storeId === s.id)
                    const best = r?.price != null && r.price === min && vals.length > 1
                    return (
                      <td key={s.id} className="p-3 tabular-nums">
                        {r?.price != null ? (
                          <span className={best ? "font-semibold text-green-700" : ""}>
                            €{r.price.toFixed(2)}
                            {!r.inStock && <Badge variant="outline" className="ml-1">out</Badge>}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>
                    )
                  })}
                </tr>
              )
            })}
          </tbody>
        </table>
      </CardContent>
    </Card>
  )
}

function AddProductDialog({ onCreated }: { onCreated: () => void }) {
  const { toast } = useToast()
  const empty = { barcode: "", name: "", category: "", brand: "", size: "", imageUrl: "", description: "" }
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(empty)
  const [busy, setBusy] = useState(false)
  const [looking, setLooking] = useState(false)
  const set = (k: keyof typeof empty, v: string) => setForm((f) => ({ ...f, [k]: v }))

  async function lookup() {
    if (!/^\d{6,14}$/.test(form.barcode)) {
      toast({ title: "Enter a barcode", description: "6–14 digits from the package.", variant: "destructive" })
      return
    }
    setLooking(true)
    const r = await fetch(`/api/admin/off-lookup?barcode=${form.barcode}`)
    setLooking(false)
    if (!r.ok) {
      toast({ title: "Not found on Open Food Facts", description: "Fill in the details by hand." })
      return
    }
    const { product } = await r.json()
    setForm((f) => ({ ...f, ...Object.fromEntries(Object.entries(product).filter(([, v]) => v)) }))
  }

  async function submit() {
    if (!form.name.trim() || !form.category) {
      toast({ title: "Name and category are required", variant: "destructive" })
      return
    }
    setBusy(true)
    const r = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    })
    setBusy(false)
    if (!r.ok) {
      const d = await r.json().catch(() => ({}))
      toast({
        title: "Product not added",
        description: d.reason === "duplicate_barcode" ? "A product with this barcode already exists." : "Check the fields and try again.",
        variant: "destructive",
      })
      return
    }
    toast({ title: "Product added", description: "It now appears for every store. Add prices below." })
    setForm(empty)
    setOpen(false)
    onCreated()
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-green-600 hover:bg-green-700">
          <Plus className="mr-2 h-4 w-4" />
          Add Product
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[560px]">
        <DialogHeader>
          <DialogTitle>Add New Product</DialogTitle>
          <DialogDescription>
            Added products appear for every store. Tip: enter the barcode and press Fetch to fill details and the photo
            from Open Food Facts.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-2 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label htmlFor="np-barcode">Barcode</Label>
            <div className="mt-1 flex gap-2">
              <Input id="np-barcode" inputMode="numeric" value={form.barcode} onChange={(e) => set("barcode", e.target.value.trim())} placeholder="e.g. 8410843142201" />
              <Button type="button" variant="outline" onClick={lookup} disabled={looking}>
                {looking ? <Loader2 className="h-4 w-4 animate-spin" /> : <ScanBarcode className="h-4 w-4" />}
                Fetch
              </Button>
            </div>
          </div>
          <div>
            <Label htmlFor="np-name">Product name</Label>
            <Input id="np-name" value={form.name} onChange={(e) => set("name", e.target.value)} />
          </div>
          <div>
            <Label htmlFor="np-category">Category</Label>
            <Select value={form.category} onValueChange={(v) => set("category", v)}>
              <SelectTrigger id="np-category">
                <SelectValue placeholder="Choose" />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {label(c)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="np-brand">Brand</Label>
            <Input id="np-brand" value={form.brand} onChange={(e) => set("brand", e.target.value)} />
          </div>
          <div>
            <Label htmlFor="np-size">Size</Label>
            <Input id="np-size" value={form.size} onChange={(e) => set("size", e.target.value)} placeholder="e.g. 1 L, 500 g" />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="np-image">Image URL (https)</Label>
            <div className="mt-1 flex items-center gap-3">
              <Input id="np-image" value={form.imageUrl} onChange={(e) => set("imageUrl", e.target.value.trim())} />
              {form.imageUrl.startsWith("https://") && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={form.imageUrl} alt="" className="h-12 w-12 rounded border object-contain" />
              )}
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={busy} className="bg-green-600 hover:bg-green-700">
            {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Add Product
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
