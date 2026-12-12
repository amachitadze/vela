"use client"

import { use, useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { Check, Loader2, Minus, Plus, Trash2, Users } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { useToast } from "@/components/ui/use-toast"
import { useAppStore, type ShoppingListItem } from "@/lib/store"

interface SharedListData {
  token: string
  ownerName: string
  name: string
  items: ShoppingListItem[]
  editable: boolean
  expiresAt: string
  updatedAt: string
  updatedBy: string | null
}

const unitPrice = (i: ShoppingListItem) =>
  i.prices.find((p) => p.store === i.selectedStore)?.price ?? (i.prices.length ? Math.min(...i.prices.map((p) => p.price)) : 0)

export default function SharedListPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = use(params)
  const { toast } = useToast()
  const [list, setList] = useState<SharedListData | null>(null)
  const [state, setState] = useState<"loading" | "ready" | "missing" | "error">("loading")
  const [signedIn, setSignedIn] = useState(false)
  const [canEdit, setCanEdit] = useState(false)
  const [isOwner, setIsOwner] = useState(false)
  const [saving, setSaving] = useState(false)
  const dirty = useRef(false)

  const load = useCallback(async () => {
    const res = await fetch(`/api/shared-lists/${token}`, { cache: "no-store" }).catch(() => null)
    if (!res) return setState((s) => (s === "loading" ? "error" : s))
    if (res.status === 404) return setState("missing")
    if (!res.ok) return setState((s) => (s === "loading" ? "error" : s))
    const data = await res.json()
    setSignedIn(data.signedIn)
    setCanEdit(data.canEdit)
    setIsOwner(data.isOwner)
    // Never overwrite changes that are still being saved
    if (!dirty.current) setList(data.list)
    setState("ready")
  }, [token])

  useEffect(() => {
    load()
  }, [load])

  // Others may be editing: refresh every few seconds while the tab is open
  useEffect(() => {
    if (!list?.editable) return
    const id = setInterval(() => {
      if (document.visibilityState === "visible") load()
    }, 6000)
    return () => clearInterval(id)
  }, [list?.editable, load])

  const save = async (items: ShoppingListItem[]) => {
    if (!list) return
    setList({ ...list, items })
    dirty.current = true
    setSaving(true)
    const res = await fetch(`/api/shared-lists/${token}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items }),
    }).catch(() => null)
    dirty.current = false
    setSaving(false)
    if (!res || !res.ok) {
      toast({ title: "Could not save", description: "Your change was not saved. Please try again.", variant: "destructive" })
      load()
    }
  }

  const changeQty = (id: string, delta: number) =>
    list && save(list.items.map((i) => (i.id === id ? { ...i, quantity: Math.min(99, Math.max(1, i.quantity + delta)) } : i)))
  const togglePurchased = (id: string) => list && save(list.items.map((i) => (i.id === id ? { ...i, purchased: !i.purchased } : i)))
  const remove = (id: string) => list && save(list.items.filter((i) => i.id !== id))

  const addAllToMyList = () => {
    if (!list) return
    const mine = useAppStore.getState().shoppingList
    const merged = [...mine]
    let added = 0
    for (const item of list.items) {
      const existing = merged.find((m) => m.productId === item.productId)
      if (existing) {
        existing.quantity = Math.min(99, existing.quantity + item.quantity)
      } else {
        merged.push({ ...item, id: `${item.productId}-${Date.now()}-${added}`, purchased: false })
      }
      added++
    }
    useAppStore.setState({ shoppingList: merged.map((m) => ({ ...m })) })
    toast({ title: "Added to your list", description: `${added} items from “${list.name}” are now in your shopping list.` })
  }

  if (state === "loading") {
    return (
      <div className="container mx-auto flex justify-center px-4 py-20">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" aria-label="Loading" />
      </div>
    )
  }

  if (state !== "ready" || !list) {
    return (
      <div className="container mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="mb-2 text-2xl font-bold">{state === "error" ? "Could not load this list" : "This list is not available"}</h1>
        <p className="mb-6 text-muted-foreground">
          {state === "error"
            ? "Check your connection and try again."
            : "The link may have expired (links last 30 days) or the owner stopped sharing it."}
        </p>
        <Button asChild className="bg-green-600 hover:bg-green-700">
          <Link href="/">Go to Vela</Link>
        </Button>
      </div>
    )
  }

  const total = list.items.reduce((s, i) => s + unitPrice(i) * i.quantity, 0)
  const expires = new Date(list.expiresAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })

  return (
    <div className="container mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-1 text-3xl font-bold">{list.name}</h1>
      <p className="mb-1 text-muted-foreground">
        Shared by {list.ownerName}
        {list.updatedBy && ` · last change by ${list.updatedBy}`}
      </p>
      <p className="mb-6 flex items-center gap-2 text-sm text-muted-foreground">
        {list.editable ? (
          <>
            <Users className="h-4 w-4 text-green-600" aria-hidden="true" />
            {canEdit ? "Everyone with this link can edit. Changes appear for others within a few seconds." : "Shared for editing. Sign in to make changes."}
          </>
        ) : (
          "View only."
        )}
        <span>· Link valid until {expires}</span>
      </p>

      <Card className="mb-4">
        <CardContent className="divide-y p-0">
          {list.items.length === 0 && <p className="p-6 text-center text-muted-foreground">This list is empty.</p>}
          {list.items.map((item) => (
            <div key={item.id} className="flex items-center gap-3 p-3 sm:p-4">
              {canEdit ? (
                <Checkbox checked={!!item.purchased} onCheckedChange={() => togglePurchased(item.id)} aria-label={`Mark ${item.name} as bought`} />
              ) : item.purchased ? (
                <Check className="h-4 w-4 text-green-600" aria-label="Bought" />
              ) : (
                <span className="h-4 w-4" />
              )}
              <div className="min-w-0 flex-1">
                <p className={`truncate font-medium ${item.purchased ? "text-muted-foreground line-through" : ""}`}>{item.name}</p>
                <p className="text-sm text-muted-foreground">
                  {item.selectedStore || "Any store"} · €{unitPrice(item).toFixed(2)}
                </p>
              </div>
              {canEdit ? (
                <div className="flex items-center gap-1">
                  <Button variant="outline" size="icon" className="h-8 w-8" aria-label="Decrease quantity" onClick={() => changeQty(item.id, -1)} disabled={item.quantity <= 1}>
                    <Minus className="h-3 w-3" />
                  </Button>
                  <span className="w-6 text-center text-sm">{item.quantity}</span>
                  <Button variant="outline" size="icon" className="h-8 w-8" aria-label="Increase quantity" onClick={() => changeQty(item.id, 1)}>
                    <Plus className="h-3 w-3" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-red-600" aria-label={`Remove ${item.name}`} onClick={() => remove(item.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <span className="text-sm">×{item.quantity}</span>
              )}
              <span className="w-16 text-right text-sm font-medium">€{(unitPrice(item) * item.quantity).toFixed(2)}</span>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="mb-6 flex items-center justify-between text-lg font-bold">
        <span>
          Total {saving && <Loader2 className="ml-1 inline h-4 w-4 animate-spin text-muted-foreground" aria-label="Saving" />}
        </span>
        <span>€{total.toFixed(2)}</span>
      </div>
      <p className="mb-6 text-xs text-muted-foreground">Prices are indicative and may change.</p>

      {isOwner ? (
        <p className="text-sm text-muted-foreground">
          This is your list. <Link href="/list/share" className="underline">Manage sharing</Link>
        </p>
      ) : signedIn ? (
        <Button className="w-full bg-green-600 hover:bg-green-700" onClick={addAllToMyList} disabled={list.items.length === 0}>
          Add all to my shopping list
        </Button>
      ) : (
        <div className="rounded-lg border p-4 text-sm">
          <p className="mb-3">Sign in to add this list to your own shopping list{list.editable ? " or to edit it" : ""}. After signing in, open this link again.</p>
          <Button asChild className="bg-green-600 hover:bg-green-700">
            <Link href="/login">Sign in</Link>
          </Button>
        </div>
      )}
    </div>
  )
}
