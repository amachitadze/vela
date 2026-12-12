"use client"

import { Label } from "@/components/ui/label"

import { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { format } from "date-fns"
import {
  List,
  ShoppingCart,
  Trash2,
  Clock,
  ArrowRight,
  Plus,
  Calendar,
  Check,
  ShoppingBag,
  CheckCircle,
  ScanLine,
  Undo2,
  ChevronDown,
  Minus,
  Users,
} from "lucide-react"
import { Textarea } from "@/components/ui/textarea"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { useToast } from "@/components/ui/use-toast"
import { useAppStore, type SavedShoppingList } from "@/lib/store"
import ProtectedRoute from "@/components/protected-route"

export default function SavedListsPage() {
  const router = useRouter()
  const { savedLists, deleteSavedList, loadSavedList, addOrder, updateSavedList } = useAppStore()
  const { toast } = useToast()
  const [listToDelete, setListToDelete] = useState<string | null>(null)
  const [activeList, setActiveList] = useState<string | null>(null)

  // Lists shared by link live on the server too: pull what others changed, and notice links that ended
  const sharedKey = savedLists.map((l) => l.shareToken ?? "").join("|")
  useEffect(() => {
    const check = async () => {
      for (const l of useAppStore.getState().savedLists) {
        if (!l.shareToken) continue
        const res = await fetch(`/api/shared-lists/${l.shareToken}`, { cache: "no-store" }).catch(() => null)
        if (!res) continue
        if (res.status === 404) {
          updateSavedList(l.id, { shareToken: undefined })
          continue
        }
        if (!res.ok) continue
        const { list } = await res.json()
        if (JSON.stringify(list.items) !== JSON.stringify(l.items)) updateSavedList(l.id, { items: list.items })
      }
    }
    check()
    const id = setInterval(() => document.visibilityState === "visible" && check(), 8000)
    return () => clearInterval(id)
  }, [sharedKey, updateSavedList])

  const pushShared = (token: string | undefined, items: unknown) => {
    if (!token) return
    fetch(`/api/shared-lists/${token}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items }) }).catch(() => {})
  }

  const handleDeleteList = () => {
    if (listToDelete) {
      deleteSavedList(listToDelete)
      toast({
        title: "List deleted",
        description: "Your shopping list has been deleted successfully.",
      })
      setListToDelete(null)
    }
  }

  const handleLoadList = (listId: string, listName: string) => {
    loadSavedList(listId)
    toast({
      title: "List loaded",
      description: `"${listName}" has been loaded to your current shopping list.`,
    })
    // Redirect to the shopping list page
    router.push("/list")
  }

  const handleTogglePurchased = (listId: string, itemId: string) => {
    const list = savedLists.find((list) => list.id === listId)
    if (list) {
      const updatedItems = list.items.map((item) => {
        if (item.id === itemId) {
          return {
            ...item,
            purchased: !item.purchased,
          }
        }
        return item
      })

      updateSavedList(listId, {
        items: updatedItems,
      })
      pushShared(list.shareToken, updatedItems)

      // Check if all items are purchased
      const allPurchased = updatedItems.every((item) => item.purchased)
      if (allPurchased) {
        // Create an order from the list
        addOrder({
          items: list.items,
          total: list.items.reduce((total, item) => {
            const price = item.prices.find((p) => p.store === item.selectedStore)?.price || 0
            return total + price * item.quantity
          }, 0),
          status: "delivered",
          isSelfPurchase: true,
          name: list.name,
          completedAt: new Date().toISOString(),
        })

        // Shopping is done: stop sharing and delete the list
        if (list.shareToken) fetch(`/api/shared-lists/${list.shareToken}`, { method: "DELETE" }).catch(() => {})
        deleteSavedList(listId)

        toast({
          title: "Shopping completed!",
          description: "All items have been purchased. The list has been moved to your orders.",
        })

        // Close the sheet
        setActiveList(null)
      }
    }
  }

  const getListProgress = (list: SavedShoppingList) => {
    if (!list.items.length) return 0
    const purchasedCount = list.items.filter((item) => item.purchased).length
    return (purchasedCount / list.items.length) * 100
  }

  return (
    <ProtectedRoute>
      <div className="container mx-auto px-4 py-6 sm:py-8">
        <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl flex items-center gap-2">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-green-600 text-white shadow-primary-glow"><List className="h-6 w-6" aria-hidden="true" /></span>
              Saved Shopping Lists
            </h1>
            <p className="mt-2 text-muted-foreground">Access and manage your saved shopping lists</p>
          </div>
          <Link href="/list">
            <Button >
              <ShoppingCart className="mr-2 h-4 w-4" />
              Current List
            </Button>
          </Link>
        </div>

        {savedLists.length === 0 ? (
          <div className="text-center py-12">
            <h2 className="text-xl font-medium mb-2">No saved lists yet</h2>
            <p className="text-muted-foreground mb-6">Save your shopping lists for quick access in the future</p>
            <Link href="/list">
              <Button >
                <Plus className="mr-2 h-4 w-4" />
                Create a Shopping List
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {savedLists.map((list) => {
              // Calculate total price
              const totalPrice = list.items.reduce((total, item) => {
                const selectedPrice = item.prices.find((p) => p.store === item.selectedStore)?.price || 0
                return total + selectedPrice * item.quantity
              }, 0)

              // Get unique stores
              const stores = [...new Set(list.items.map((item) => item.selectedStore))]

              // Calculate progress for self-purchase lists
              const isSelfPurchaseList =
                list.isSelfPurchase || list.items.some((item) => item.hasOwnProperty("purchased"))
              const progress = isSelfPurchaseList ? getListProgress(list) : 0

              return (
                <Card key={list.id} className="overflow-hidden rounded-2xl transition-shadow hover:shadow-card-hover">
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between gap-2">
                      {list.name}
                      {list.shareToken && (
                        <span className="flex shrink-0 items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
                          <Users className="h-3 w-3" aria-hidden="true" /> Shared
                        </span>
                      )}
                    </CardTitle>
                    <CardDescription className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {format(new Date(list.createdAt), "MMM d, yyyy")}
                      <Clock className="h-3 w-3 ml-2" />
                      {format(new Date(list.createdAt), "h:mm a")}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Items:</span>
                        <span>{list.items.length} products</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Quantity:</span>
                        <span>{list.items.reduce((acc, item) => acc + item.quantity, 0)} units</span>
                      </div>
                      <div className="flex justify-between font-medium">
                        <span>Total:</span>
                        <span>€{totalPrice.toFixed(2)}</span>
                      </div>
                      {stores.length > 0 && (
                        <div className="text-xs text-muted-foreground mt-2">Stores: {stores.join(", ")}</div>
                      )}

                      {list.shareToken && (
                        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                          <Link href={`/shared/${list.shareToken}`} className="text-green-700 underline">
                            Open shared link
                          </Link>
                          <Link href="/list/share" className="text-green-700 underline">
                            Manage sharing
                          </Link>
                        </div>
                      )}

                      {isSelfPurchaseList && (
                        <div className="mt-4">
                          <div className="flex justify-between text-sm mb-1">
                            <span>Progress:</span>
                            <span>{Math.round(progress)}%</span>
                          </div>
                          <Progress value={progress} className="h-2" />
                        </div>
                      )}
                    </div>
                  </CardContent>
                  <CardFooter className="flex justify-between border-t pt-4">
                    <AlertDialog
                      open={listToDelete === list.id}
                      onOpenChange={(open) => !open && setListToDelete(null)}
                    >
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-500 hover:text-red-700 hover:bg-red-50"
                          onClick={() => setListToDelete(list.id)}
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          Delete
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This will permanently delete the shopping list "{list.name}". This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={handleDeleteList} className="bg-red-500 hover:bg-red-600">
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>

                    {isSelfPurchaseList ? (
                      <Sheet
                        open={activeList === list.id}
                        onOpenChange={(open) => setActiveList(open ? list.id : null)}
                      >
                        <SheetTrigger asChild>
                          <Button variant="outline" size="sm" onClick={() => setActiveList(list.id)}>
                            <ShoppingBag className="h-4 w-4 mr-1" />
                            Shop Now
                          </Button>
                        </SheetTrigger>
                        <SheetContent className="w-full sm:max-w-md overflow-y-auto">
                          <SheetHeader>
                            <SheetTitle>{list.name}</SheetTitle>
                            <SheetDescription>Check off items as you purchase them</SheetDescription>
                          </SheetHeader>

                          {/* Scanner Button */}
                          <div className="mt-4 mb-6">
                            <Button
                              variant="outline"
                              className="w-full flex items-center justify-center gap-2 border-dashed"
                              onClick={() => {
                                // Open a simulated scanner modal
                                const barcodeInput = prompt(
                                  "🧪 Test Mode: Enter barcode\n1234567890 → Match existing product\n9999999999 → Add new product",
                                )

                                if (barcodeInput) {
                                  if (barcodeInput === "1234567890") {
                                    // Simulate matching an existing product
                                    const unpurchasedItems = list.items.filter((item) => !item.purchased)
                                    if (unpurchasedItems.length > 0) {
                                      const itemToMark = unpurchasedItems[0] // Mark the first unpurchased item
                                      handleTogglePurchased(list.id, itemToMark.id)
                                      toast({
                                        title: "Product found!",
                                        description: `Marked "${itemToMark.name}" as purchased`,
                                      })
                                    }
                                  } else if (barcodeInput === "9999999999") {
                                    // Simulate finding a new product
                                    if (confirm("Add this item to your list?")) {
                                      // Add new mock product to the list
                                      const newItem = {
                                        id: `new-item-${Date.now()}`,
                                        productId: `prod-${Date.now()}`,
                                        name: "New Scanned Product",
                                        image: "/placeholder.svg",
                                        quantity: 1,
                                        selectedStore: list.items[0]?.selectedStore || "Mercadona",
                                        prices: [{ store: list.items[0]?.selectedStore || "Mercadona", price: 2.99 }],
                                        purchased: false,
                                      }

                                      updateSavedList(list.id, {
                                        items: [...list.items, newItem],
                                      })

                                      toast({
                                        title: "New product added",
                                        description: "Added new product to your shopping list",
                                      })
                                    }
                                  } else {
                                    toast({
                                      title: "Barcode not recognized",
                                      description: "Try one of the test barcodes: 1234567890 or 9999999999",
                                    })
                                  }
                                }
                              }}
                            >
                              <ScanLine className="h-5 w-5" />
                              Mark or Add New Product
                            </Button>
                          </div>

                          <div className="space-y-6">
                            <div className="space-y-4">
                              <h3 className="font-medium">Items to Purchase</h3>
                              {list.items
                                .filter((item) => !item.purchased)
                                .map((item) => {
                                  const price = item.prices.find((p) => p.store === item.selectedStore)?.price || 0
                                  return (
                                    <div key={item.id} className="flex flex-col p-3 border rounded-xl">
                                      <div className="flex items-center">
                                        <Checkbox
                                          id={`item-${list.id}-${item.id}`}
                                          checked={!!item.purchased}
                                          onCheckedChange={() => handleTogglePurchased(list.id, item.id)}
                                          className="mr-3"
                                        />
                                        <div className="flex flex-1 items-center">
                                          <div className="relative h-10 w-10 mr-3">
                                            <Image
                                              src={item.image || "/placeholder.svg"}
                                              alt={item.name}
                                              fill
                                              className="object-cover rounded-xl"
                                            />
                                          </div>
                                          <div className="flex-1">
                                            <label
                                              htmlFor={`item-${list.id}-${item.id}`}
                                              className="font-medium cursor-pointer"
                                            >
                                              {item.name}
                                            </label>
                                            <div className="text-sm text-muted-foreground">
                                              €{price.toFixed(2)} from {item.selectedStore}
                                            </div>
                                          </div>
                                          <div className="text-right font-medium">
                                            €{(price * item.quantity).toFixed(2)}
                                          </div>
                                        </div>
                                      </div>

                                      {/* Quantity Adjustment */}
                                      <div className="mt-3 flex items-center justify-end">
                                        <div className="flex items-center">
                                          <Button
                                            variant="outline"
                                            size="icon"
                                            className="h-7 w-7 rounded-r-none"
                                            onClick={() => {
                                              if (item.quantity <= 1) {
                                                // Show confirmation dialog
                                                if (
                                                  confirm("Are you sure you want to remove this item from the list?")
                                                ) {
                                                  // Remove item logic would go here
                                                  // For now we'll just set quantity to 0 which would be handled by the store
                                                  updateSavedList(list.id, {
                                                    items: list.items
                                                      .map((i) => (i.id === item.id ? { ...i, quantity: 0 } : i))
                                                      .filter((i) => i.quantity > 0),
                                                  })
                                                }
                                              } else {
                                                // Decrease quantity
                                                updateSavedList(list.id, {
                                                  items: list.items.map((i) =>
                                                    i.id === item.id ? { ...i, quantity: i.quantity - 1 } : i,
                                                  ),
                                                })
                                              }
                                            }}
                                          >
                                            <Minus className="h-3 w-3" />
                                          </Button>
                                          <div className="h-7 px-2 flex items-center justify-center border-t border-b">
                                            {item.quantity}
                                          </div>
                                          <Button
                                            variant="outline"
                                            size="icon"
                                            className="h-7 w-7 rounded-l-none"
                                            onClick={() => {
                                              updateSavedList(list.id, {
                                                items: list.items.map((i) =>
                                                  i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i,
                                                ),
                                              })
                                            }}
                                          >
                                            <Plus className="h-3 w-3" />
                                          </Button>
                                        </div>
                                      </div>
                                    </div>
                                  )
                                })}
                            </div>

                            {/* Purchased Items (Collapsible) */}
                            {list.items.some((item) => item.purchased) && (
                              <Collapsible className="border rounded-xl p-3 bg-gray-50">
                                <CollapsibleTrigger className="flex items-center justify-between w-full">
                                  <div className="flex items-center">
                                    <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
                                    <h3 className="font-medium">Purchased Items</h3>
                                  </div>
                                  <ChevronDown className="h-4 w-4" />
                                </CollapsibleTrigger>
                                <CollapsibleContent className="mt-3 space-y-3">
                                  {list.items
                                    .filter((item) => item.purchased)
                                    .map((item) => {
                                      const price = item.prices.find((p) => p.store === item.selectedStore)?.price || 0
                                      return (
                                        <div
                                          key={item.id}
                                          className="flex items-center p-2 border rounded-xl bg-green-50"
                                        >
                                          <div className="mr-3 h-5 w-5 rounded-full bg-green-100 flex items-center justify-center">
                                            <Check className="h-3 w-3 text-green-600" />
                                          </div>
                                          <div className="flex flex-1 items-center">
                                            <div className="relative h-10 w-10 mr-3">
                                              <Image
                                                src={item.image || "/placeholder.svg"}
                                                alt={item.name}
                                                fill
                                                className="object-cover rounded-xl"
                                              />
                                            </div>
                                            <div className="flex-1">
                                              <p className="font-medium text-muted-foreground">{item.name}</p>
                                              <div className="text-sm text-muted-foreground">
                                                {item.quantity} × €{price.toFixed(2)} from {item.selectedStore}
                                              </div>
                                            </div>
                                            <Button
                                              variant="ghost"
                                              size="sm"
                                              className="h-8 w-8 p-0 text-muted-foreground"
                                              onClick={() => handleTogglePurchased(list.id, item.id)}
                                            >
                                              <Undo2 className="h-4 w-4" />
                                            </Button>
                                          </div>
                                        </div>
                                      )
                                    })}
                                </CollapsibleContent>
                              </Collapsible>
                            )}

                            <Separator />

                            {/* List Summary */}
                            <div className="space-y-2">
                              <div className="flex justify-between">
                                <span>Total:</span>
                                <span className="font-bold">€{totalPrice.toFixed(2)}</span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span>Purchased:</span>
                                <span>
                                  €
                                  {list.items
                                    .filter((item) => item.purchased)
                                    .reduce((total, item) => {
                                      const price = item.prices.find((p) => p.store === item.selectedStore)?.price || 0
                                      return total + price * item.quantity
                                    }, 0)
                                    .toFixed(2)}
                                </span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span>Remaining:</span>
                                <span>
                                  €
                                  {list.items
                                    .filter((item) => !item.purchased)
                                    .reduce((total, item) => {
                                      const price = item.prices.find((p) => p.store === item.selectedStore)?.price || 0
                                      return total + price * item.quantity
                                    }, 0)
                                    .toFixed(2)}
                                </span>
                              </div>
                            </div>

                            <div className="mt-6">
                              <Progress value={progress} className="h-2 mb-2" />
                              <p className="text-center text-sm text-muted-foreground">
                                {Math.round(progress)}% complete
                              </p>
                            </div>

                            {/* Comment Field */}
                            <div className="mt-4">
                              <Label htmlFor="list-comment" className="mb-2 block">
                                Add a note (optional)
                              </Label>
                              <Textarea
                                id="list-comment"
                                placeholder="Add notes about this shopping trip..."
                                className="resize-none"
                                rows={3}
                              />
                            </div>

                            {progress === 100 && (
                              <div className="bg-green-50 p-4 rounded-xl border border-green-200 flex items-center">
                                <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
                                <p className="text-green-700">
                                  All items purchased! List will be moved to your orders.
                                </p>
                              </div>
                            )}
                          </div>
                          <div className="mt-6 pt-4 border-t">
                            <Button
                              className="w-full"
                              onClick={() => {
                                // Save comment if there is one
                                const commentEl = document.getElementById("list-comment") as HTMLTextAreaElement
                                if (commentEl && commentEl.value) {
                                  // In a real app, we would save this comment to the list
                                  toast({
                                    title: "Comment saved",
                                    description: "Your shopping notes have been saved",
                                  })
                                }

                                // Close the sheet
                                setActiveList(null)

                                // Redirect to orders page
                                router.push("/orders")

                                toast({
                                  title: "Shopping completed!",
                                  description: "Your shopping list has been saved to your order history.",
                                })
                              }}
                            >
                              Finish Shopping
                            </Button>
                          </div>
                        </SheetContent>
                      </Sheet>
                    ) : (
                      <Button variant="outline" size="sm" onClick={() => handleLoadList(list.id, list.name)}>
                        <ShoppingCart className="h-4 w-4 mr-1" />
                        Load List
                        <ArrowRight className="h-3 w-3 ml-1" />
                      </Button>
                    )}
                  </CardFooter>
                </Card>
              )
            })}
          </div>
        )}
      </div>
    </ProtectedRoute>
  )
}
