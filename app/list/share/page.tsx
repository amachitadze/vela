"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import {
  ArrowLeft,
  LinkIcon,
  FileJson,
  FileSpreadsheetIcon as FileCsv,
  Copy,
  Printer,
  FileText,
  Users,
  Loader2,
  Upload,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import QRCodeDisplay from "@/components/qr-code-display"
import { useToast } from "@/components/ui/use-toast"
import { useAppStore } from "@/lib/store"
import { useAuthStore } from "@/lib/auth-store"
import PrintDocument from "@/components/print-document"

type Group = { store: string; items: { id: string; name: string; quantity: number; unit: number | null }[]; subtotal: number }

/** The shopping list, grouped by store with a tick box per item (used on screen and in print). */
function ListSheet({ groups, total, count }: { groups: Group[]; total: number; count: number }) {
  return (
    <div className="text-[11pt]">
      {groups.map((g) => (
        <section key={g.store} className="mb-4 break-inside-avoid">
          <h3 className="mb-1 flex justify-between border-b pb-1 font-bold">
            <span>{g.store || "Any store"}</span>
            <span>€{g.subtotal.toFixed(2)}</span>
          </h3>
          <ul>
            {g.items.map((i) => (
              <li key={i.id} className="flex items-start gap-2 py-0.5">
                <span className="mt-[3px] inline-block h-3 w-3 shrink-0 border border-black" />
                <span className="flex-1">{i.name}</span>
                <span className="w-10 text-center">×{i.quantity}</span>
                <span className="w-16 text-right">{i.unit != null ? `€${(i.unit * i.quantity).toFixed(2)}` : "—"}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <p className="flex justify-between border-t-2 border-black pt-2 font-bold">
        <span>Total · {count} items</span>
        <span>€{total.toFixed(2)}</span>
      </p>
    </div>
  )
}

export default function ShareListPage() {
  const [collaborativeEditing, setCollaborativeEditing] = useState(false)
  const { toast } = useToast()
  const { getShoppingListAsText, shoppingList } = useAppStore()

  const { groups, total, itemCount } = useMemo(() => {
    const byStore = new Map<string, Group>()
    let sum = 0
    let count = 0
    for (const item of shoppingList) {
      const own = item.prices.find((p) => p.store === item.selectedStore)?.price
      const unit = own ?? (item.prices.length ? Math.min(...item.prices.map((p) => p.price)) : null)
      const g = byStore.get(item.selectedStore) ?? { store: item.selectedStore, items: [], subtotal: 0 }
      g.items.push({ id: item.id, name: item.name, quantity: item.quantity, unit })
      g.subtotal += (unit ?? 0) * item.quantity
      byStore.set(item.selectedStore, g)
      sum += (unit ?? 0) * item.quantity
      count += item.quantity
    }
    return { groups: [...byStore.values()].sort((a, b) => a.store.localeCompare(b.store)), total: sum, itemCount: count }
  }, [shoppingList])

  const { isAuthenticated } = useAuthStore()
  const [token, setToken] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [sharedItems, setSharedItems] = useState<typeof shoppingList | null>(null)
  const savedLists = useAppStore((s) => s.savedLists)
  const shareUrl = token && typeof window !== "undefined" ? `${window.location.origin}/shared/${token}` : null

  const stored = () => {
    try {
      return JSON.parse(localStorage.getItem("vela-last-share") || "null") as { token: string; editable: boolean } | null
    } catch {
      return null
    }
  }

  // Pick up the link created earlier, if it is still valid
  useEffect(() => {
    const last = stored()
    if (!last || !isAuthenticated) return
    fetch(`/api/shared-lists/${last.token}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.ok && d.isOwner) {
          setToken(last.token)
          setCollaborativeEditing(d.list.editable)
          // Links created before My Lists support have no copy yet: add it now
          setSharedItems(d.list.items)
        } else localStorage.removeItem("vela-last-share")
      })
      .catch(() => {})
  }, [isAuthenticated])

  /** Keep a copy of a shared list in My Lists, linked to the shared one by its token */
  const ensureSavedCopy = (shareToken: string, items: typeof shoppingList) => {
    const app = useAppStore.getState()
    if (app.savedLists.some((l) => l.shareToken === shareToken)) return
    useAppStore.setState({
      savedLists: [
        ...app.savedLists,
        {
          id: `list-${Date.now()}`,
          name: `Shared list · ${new Date().toLocaleDateString("en-GB")}`,
          createdAt: new Date().toISOString(),
          items: items.map((i) => ({ ...i })),
          isSelfPurchase: true,
          shareToken,
        },
      ],
    })
  }

  // The account sync can replace the saved lists after this page loads, so (re)add the copy whenever it is missing
  useEffect(() => {
    if (token && sharedItems && !savedLists.some((l) => l.shareToken === token)) ensureSavedCopy(token, sharedItems)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, sharedItems, savedLists])

  const fail = (description = "Something went wrong. Please try again.") =>
    toast({ title: "Could not complete this", description, variant: "destructive" })

  const stopSharing = async () => {
    if (!token) return
    setBusy(true)
    await fetch(`/api/shared-lists/${token}`, { method: "DELETE" }).catch(() => null)
    localStorage.removeItem("vela-last-share")
    const app = useAppStore.getState()
    useAppStore.setState({ savedLists: app.savedLists.map((l) => (l.shareToken === token ? { ...l, shareToken: undefined } : l)) })
    setToken(null)
    setBusy(false)
  }

  // The permission is fixed when a link is created, so switching mode retires the old link
  const changeMode = async (value: boolean) => {
    setCollaborativeEditing(value)
    if (token) await stopSharing()
  }

  const createLink = async () => {
    setBusy(true)
    const res = await fetch("/api/shared-lists", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Shopping list", items: shoppingList, editable: collaborativeEditing }),
    }).catch(() => null)
    setBusy(false)
    if (!res || !res.ok) return fail(res?.status === 401 ? "Please sign in first." : undefined)
    const data = await res.json()
    localStorage.setItem("vela-last-share", JSON.stringify({ token: data.token, editable: collaborativeEditing }))
    setToken(data.token)
    // The list is now waiting for others, so keep a copy in My Lists (it stays linked to the shared copy)
    setSharedItems(shoppingList.map((i) => ({ ...i, purchased: false })))
    toast({ title: "Saved in My Lists", description: "This list is also in My Lists, where you can follow changes and tick items off." })
  }

  const updateLink = async () => {
    if (!token) return
    setBusy(true)
    const res = await fetch(`/api/shared-lists/${token}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: shoppingList }),
    }).catch(() => null)
    setBusy(false)
    if (!res || !res.ok) return fail()
    const app = useAppStore.getState()
    useAppStore.setState({
      savedLists: app.savedLists.map((l) => (l.shareToken === token ? { ...l, items: shoppingList.map((i) => ({ ...i })) } : l)),
    })
    toast({ title: "Shared list updated", description: "People with the link now see your latest list." })
  }

  const handleCopyLink = () => {
    if (!shareUrl) return
    navigator.clipboard.writeText(shareUrl)
    toast({ title: "Link copied", description: "The sharing link has been copied to your clipboard." })
  }

  const downloadQr = () => {
    const canvas = document.querySelector("canvas")
    if (!canvas) return
    const a = document.createElement("a")
    a.href = canvas.toDataURL("image/png")
    a.download = "vela-shopping-list-qr.png"
    a.click()
  }

  const download = (filename: string, mime: string, content: string) => {
    const url = URL.createObjectURL(new Blob([content], { type: mime }))
    const a = document.createElement("a")
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }

  const importFile = async (file: File | undefined) => {
    if (!file) return
    try {
      const data = JSON.parse(await file.text())
      const incoming: any[] = Array.isArray(data) ? data : data?.items
      const valid = (incoming ?? []).filter(
        (i) => i && typeof i.productId === "string" && typeof i.name === "string" && Array.isArray(i.prices) && Number.isFinite(i.quantity),
      )
      if (valid.length === 0) throw new Error("no items")
      const mine = useAppStore.getState().shoppingList
      const merged = mine.map((m) => ({ ...m }))
      let added = 0
      for (const i of valid) {
        const existing = merged.find((m) => m.productId === i.productId)
        const qty = Math.min(99, Math.max(1, Math.round(i.quantity)))
        if (existing) existing.quantity = Math.min(99, existing.quantity + qty)
        else {
          merged.push({
            id: `${i.productId}-${Date.now()}-${added}`,
            productId: i.productId,
            name: i.name.slice(0, 200),
            image: typeof i.image === "string" ? i.image : "",
            quantity: qty,
            selectedStore: typeof i.selectedStore === "string" ? i.selectedStore : "",
            prices: i.prices
              .filter((p: any) => p && typeof p.store === "string" && Number.isFinite(p.price))
              .map((p: any) => ({ store: p.store, price: p.price, ...(Number.isFinite(p.originalPrice) ? { originalPrice: p.originalPrice } : {}) })),
            purchased: false,
          })
        }
        added++
      }
      useAppStore.setState({ shoppingList: merged })
      toast({ title: "List imported", description: `${added} item${added === 1 ? "" : "s"} added to your shopping list.` })
    } catch {
      toast({ title: "Could not import", description: "Choose a JSON file exported from Vela.", variant: "destructive" })
    }
  }

  const exportList = (format: "json" | "csv") => {
    const day = new Date().toISOString().slice(0, 10)
    const rows = groups.flatMap((g) => g.items.map((i) => ({ store: g.store, name: i.name, quantity: i.quantity, unit: i.unit })))
    if (format === "json") {
      download(
        `vela-shopping-list-${day}.json`,
        "application/json",
        JSON.stringify({ app: "Vela", exportedAt: new Date().toISOString(), total: Number(total.toFixed(2)), items: shoppingList }, null, 2),
      )
    } else {
      const q = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`
      const lines = [["Store", "Item", "Quantity", "Unit price (EUR)", "Line total (EUR)"].map(q).join(",")]
      for (const r of rows) {
        lines.push([q(r.store), q(r.name), r.quantity, r.unit != null ? r.unit.toFixed(2) : "", r.unit != null ? (r.unit * r.quantity).toFixed(2) : ""].join(","))
      }
      lines.push(["", q("Total"), "", "", total.toFixed(2)].join(","))
      download(`vela-shopping-list-${day}.csv`, "text/csv;charset=utf-8", "\ufeff" + lines.join("\r\n"))
    }
  }
  const handleCopyText = () => {
    navigator.clipboard.writeText(getShoppingListAsText())
    toast({
      title: "Text copied",
      description: "The shopping list text has been copied to your clipboard.",
    })
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {shoppingList.length > 0 && (
        <PrintDocument title="Shopping list" subtitle={`${itemCount} items · ${groups.length} store${groups.length === 1 ? "" : "s"}`} note="Prices are indicative and may change. Tick items off as you shop.">
          <ListSheet groups={groups} total={total} count={itemCount} />
        </PrintDocument>
      )}
      <Link href="/list" className="inline-flex items-center text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to shopping list
      </Link>

      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">Share Your Shopping List</h1>
        <p className="text-muted-foreground mb-6">
          Share your shopping list with family, friends, or save it for later
        </p>

        <Tabs defaultValue="link-qr" className="mb-8">
          <TabsList className="grid grid-cols-4 mb-4">
            <TabsTrigger value="link-qr">
              <LinkIcon className="h-4 w-4 mr-2" />
              Link & QR
            </TabsTrigger>
            <TabsTrigger value="text">
              <FileText className="h-4 w-4 mr-2" />
              Text
            </TabsTrigger>
            <TabsTrigger value="print">
              <Printer className="h-4 w-4 mr-2" />
              Print
            </TabsTrigger>
            <TabsTrigger value="export">
              <FileJson className="h-4 w-4 mr-2" />
              Export
            </TabsTrigger>
          </TabsList>

          <TabsContent value="link-qr">
            <Card>
              <CardHeader>
                <CardTitle>Share via Link or QR Code</CardTitle>
                <CardDescription>
                  Create a link to your list. Anyone who opens it or scans the QR code sees the list, and signed-in people can add it to their own.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center space-x-2">
                  <Switch id="collaborative-mode" checked={collaborativeEditing} onCheckedChange={changeMode} />
                  <Label htmlFor="collaborative-mode" className="flex items-center cursor-pointer">
                    <Users className="h-4 w-4 mr-2 text-green-600" />
                    Enable collaborative editing
                  </Label>
                </div>

                <div className="text-sm text-muted-foreground">
                  {collaborativeEditing
                    ? "Signed-in people with the link can tick items off, change quantities and remove items. Great for planning an event together."
                    : "People with the link can only view the list."}
                </div>

                {!isAuthenticated ? (
                  <div className="rounded-lg border p-4 text-sm">
                    <p className="mb-3">Sign in to create a share link.</p>
                    <Button asChild className="bg-green-600 hover:bg-green-700">
                      <Link href="/login">Sign in</Link>
                    </Button>
                  </div>
                ) : !shareUrl ? (
                  <Button
                    className="w-full bg-green-600 hover:bg-green-700"
                    onClick={createLink}
                    disabled={shoppingList.length === 0 || busy}
                  >
                    {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <LinkIcon className="mr-2 h-4 w-4" />}
                    {shoppingList.length === 0 ? "Add products to your list first" : "Create link and QR code"}
                  </Button>
                ) : (
                  <>
                    <div className="flex">
                      <Input readOnly value={shareUrl} className="rounded-r-none" aria-label="Share link" />
                      <Button className="rounded-l-none bg-green-600 hover:bg-green-700" onClick={handleCopyLink}>
                        <Copy className="h-4 w-4 mr-2" />
                        Copy
                      </Button>
                    </div>

                    <div className="flex flex-col items-center pt-2">
                      <p className="text-sm font-medium mb-4">Or share via QR code:</p>
                      <QRCodeDisplay value={shareUrl} />
                      <Button variant="outline" className="mt-4" onClick={downloadQr}>
                        Download QR Code
                      </Button>
                    </div>

                    <div className="flex flex-col gap-2 sm:flex-row">
                      <Button variant="outline" className="flex-1" onClick={updateLink} disabled={busy}>
                        Update shared list with my current list
                      </Button>
                      <Button variant="outline" className="flex-1 text-red-600" onClick={stopSharing} disabled={busy}>
                        Stop sharing
                      </Button>
                    </div>
                    <Button asChild variant="outline" className="w-full">
                      <Link href="/saved-lists">
                        <FileText className="mr-2 h-4 w-4" />
                        This list is also in My Lists — open My Lists
                      </Link>
                    </Button>
                    <p className="text-sm text-muted-foreground">
                      The link works for 30 days. The shared copy does not change when you edit your own list, so press “Update” to send your latest changes.
                    </p>
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="text">
            <Card>
              <CardHeader>
                <CardTitle>Share as Text</CardTitle>
                <CardDescription>Copy the formatted text of your shopping list</CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea readOnly className="min-h-[200px] font-mono text-sm" value={getShoppingListAsText()} />
                <Button className="mt-4 w-full bg-green-600 hover:bg-green-700" onClick={handleCopyText}>
                  <Copy className="h-4 w-4 mr-2" />
                  Copy to Clipboard
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="print">
            <Card>
              <CardHeader>
                <CardTitle>Printable Version</CardTitle>
                <CardDescription>Print your shopping list or save it as a PDF</CardDescription>
              </CardHeader>
              <CardContent>
                {shoppingList.length === 0 ? (
                  <p className="mb-4 text-sm text-muted-foreground">
                    Your shopping list is empty. Add products to it, then come back to print it.
                  </p>
                ) : (
                  <div className="mb-4 rounded-lg border p-6">
                    <ListSheet groups={groups} total={total} count={itemCount} />
                  </div>
                )}

                <Button className="w-full" onClick={() => window.print()} disabled={shoppingList.length === 0}>
                  <Printer className="mr-2 h-4 w-4" />
                  Print / Save as PDF
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="export">
            <Card>
              <CardHeader>
                <CardTitle>Export Shopping List</CardTitle>
                <CardDescription>Download your shopping list, or bring a saved one back</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center">
                    <FileJson className="h-6 w-6 mr-3 text-blue-500" />
                    <div>
                      <h3 className="font-medium">JSON Format</h3>
                      <p className="text-sm text-muted-foreground">Backup file with every detail of your list</p>
                    </div>
                  </div>
                  <Button variant="outline" onClick={() => exportList("json")} disabled={shoppingList.length === 0}>Download</Button>
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center">
                    <FileCsv className="h-6 w-6 mr-3 text-green-500" />
                    <div>
                      <h3 className="font-medium">CSV Format</h3>
                      <p className="text-sm text-muted-foreground">Opens in Excel or Google Sheets</p>
                    </div>
                  </div>
                  <Button variant="outline" onClick={() => exportList("csv")} disabled={shoppingList.length === 0}>Download</Button>
                </div>
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center">
                    <Upload className="h-6 w-6 mr-3 text-orange-500" />
                    <div>
                      <h3 className="font-medium">Import from JSON</h3>
                      <p className="text-sm text-muted-foreground">Add items from a Vela JSON file to your current list</p>
                    </div>
                  </div>
                  <Button variant="outline" onClick={() => document.getElementById("import-json")?.click()}>
                    Choose file
                  </Button>
                  <input
                    id="import-json"
                    type="file"
                    accept="application/json,.json"
                    className="sr-only"
                    aria-label="Choose a JSON file to import"
                    onChange={(e) => {
                      importFile(e.target.files?.[0])
                      e.target.value = ""
                    }}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
