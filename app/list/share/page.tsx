"use client"

import { useMemo, useState } from "react"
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

  const shareUrl = "https://compareprecios.app/shared-list/abc123"
  const collaborativeUrl = "https://compareprecios.app/shared-list/abc123/edit"

  const handleCopyLink = () => {
    navigator.clipboard.writeText(collaborativeEditing ? collaborativeUrl : shareUrl)
    toast({
      title: "Link copied",
      description: "The sharing link has been copied to your clipboard.",
    })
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
                <CardDescription>Copy the link or scan the QR code to share your shopping list</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex">
                  <Input
                    readOnly
                    value={collaborativeEditing ? collaborativeUrl : shareUrl}
                    className="rounded-r-none"
                  />
                  <Button className="rounded-l-none bg-green-600 hover:bg-green-700" onClick={handleCopyLink}>
                    <Copy className="h-4 w-4 mr-2" />
                    Copy
                  </Button>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="collaborative-mode"
                    checked={collaborativeEditing}
                    onCheckedChange={setCollaborativeEditing}
                  />
                  <Label htmlFor="collaborative-mode" className="flex items-center cursor-pointer">
                    <Users className="h-4 w-4 mr-2 text-green-600" />
                    Enable collaborative editing
                  </Label>
                </div>

                <div className="text-sm text-muted-foreground">
                  {collaborativeEditing
                    ? "Others can add or modify items in this shopping list. Great for planning events together!"
                    : "Others can only view this shopping list but cannot make changes."}
                </div>

                <div className="flex flex-col items-center pt-4">
                  <p className="text-sm font-medium mb-4">Or share via QR code:</p>
                  <QRCodeDisplay value={collaborativeEditing ? collaborativeUrl : shareUrl} />
                  <Button className="mt-4 bg-green-600 hover:bg-green-700">Download QR Code</Button>
                </div>

                <p className="text-sm text-muted-foreground mt-4">
                  This link will be valid for 30 days.{" "}
                  {collaborativeEditing
                    ? "Anyone with this link can view and edit your shopping list."
                    : "Anyone with this link can view your shopping list."}
                </p>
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
                <CardDescription>Download your shopping list in different formats</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center">
                    <FileJson className="h-6 w-6 mr-3 text-blue-500" />
                    <div>
                      <h3 className="font-medium">JSON Format</h3>
                      <p className="text-sm text-muted-foreground">Export as JSON for programmatic use</p>
                    </div>
                  </div>
                  <Button variant="outline">Download</Button>
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center">
                    <FileCsv className="h-6 w-6 mr-3 text-green-500" />
                    <div>
                      <h3 className="font-medium">CSV Format</h3>
                      <p className="text-sm text-muted-foreground">Export as CSV for spreadsheet applications</p>
                    </div>
                  </div>
                  <Button variant="outline">Download</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
