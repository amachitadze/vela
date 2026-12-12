"use client"

import Link from "next/link"
import Image from "next/image"
import { useParams, useRouter } from "next/navigation"
import { format } from "date-fns"
import {
  ArrowLeft,
  ShoppingBag,
  Calendar,
  Clock,
  Truck,
  CheckCircle,
  XCircle,
  MapPin,
  Phone,
  User,
  Copy,
  Share2,
  Download,
  FileText,
  ShoppingCart,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { useToast } from "@/components/ui/use-toast"
import PrintDocument from "@/components/print-document"
import { useAppStore } from "@/lib/store"
import { usePersistHydrated } from "@/hooks/use-persist-hydrated"

const STATUS_TEXT: Record<string, string> = {
  delivered: "Received",
  processing: "Processing",
  cancelled: "Cancelled",
  "self-purchased": "Completed",
}

const getStatusBadge = (status: string, isSelfPurchase?: boolean) => {
  if (isSelfPurchase || status === "self-purchased") {
    return (
      <Badge className="bg-purple-100 text-purple-700 hover:bg-purple-200">
        <CheckCircle className="h-3 w-3 mr-1" /> Completed
      </Badge>
    )
  }

  switch (status) {
    case "delivered":
      return (
        <Badge className="bg-green-100 text-green-700 hover:bg-green-200">
          <CheckCircle className="h-3 w-3 mr-1" /> Received
        </Badge>
      )
    case "processing":
      return (
        <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-200">
          <Truck className="h-3 w-3 mr-1" /> Processing
        </Badge>
      )
    case "cancelled":
      return (
        <Badge className="bg-red-100 text-red-700 hover:bg-red-200">
          <XCircle className="h-3 w-3 mr-1" /> Cancelled
        </Badge>
      )
    default:
      return (
        <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-200">
          <Clock className="h-3 w-3 mr-1" /> Pending
        </Badge>
      )
  }
}

export default function OrderDetailsPage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const orders = useAppStore((s) => s.orders)
  const ready = usePersistHydrated(useAppStore)
  const { updateOrderStatus } = useAppStore()
  const stored = orders.find((o) => o.id === (params.id as string))
  const loading = !ready

  // The page below was written for a simple view model: map the stored order onto it
  const order: any = stored && {
    ...stored,
    name: stored.name || `Order #${stored.id.replace("order-", "").slice(-5)}`,
    status: stored.isSelfPurchase ? "self-purchased" : stored.status,
    items: stored.items.map((i) => ({
      ...i,
      price: i.prices.find((p) => p.store === i.selectedStore)?.price ?? (i.prices[0]?.price || 0),
    })),
    deliveryDetails: stored.isSelfPurchase
      ? undefined
      : {
          name: "—",
          phone: "—",
          address: "—",
          city: "",
          postalCode: "",
          instructions: "",
          ...stored.deliveryDetails,
          deliveryService:
            stored.deliveryMethod === "store-pickup" || stored.deliveryDetails?.deliveryService === "store-pickup"
              ? "store-pickup"
              : "Vela delivery",
          // a time slot text is not a date: fall back to the order date
          deliveryTime: Number.isNaN(Date.parse(stored.deliveryDetails?.deliveryTime ?? "")) ? stored.date : stored.deliveryDetails!.deliveryTime,
        },
  }

  const handleDuplicateList = () => {
    if (!order) return
    const current = useAppStore.getState().shoppingList
    const merged = [...current]
    for (const item of stored!.items) {
      const existing = merged.find((m) => m.productId === item.productId)
      if (existing) existing.quantity = Math.min(99, existing.quantity + item.quantity)
      else merged.push({ ...item, id: `${item.productId}-${Date.now()}`, purchased: false })
    }
    useAppStore.setState({ shoppingList: merged.map((m) => ({ ...m })) })
    toast({
      title: "List duplicated",
      description: "All items have been added to your shopping list",
    })
    router.push("/list")
  }

  const markReceived = () => {
    updateOrderStatus(order.id, "delivered")
    toast({ title: "Order received", description: "The order was moved to Received." })
  }
  const cancelOrder = () => {
    updateOrderStatus(order.id, "cancelled")
    toast({ title: "Order cancelled", description: "The order was moved to Cancelled." })
  }
  if (loading) {
    return <div className="container mx-auto px-4 py-6 sm:py-8">Loading...</div>
  }

  if (!order) {
    return (
      <div className="container mx-auto px-4 py-6 sm:py-8">
        <h1 className="text-2xl font-bold">Order not found</h1>
        <Link href="/orders" className="text-green-600 hover:underline">
          Return to orders
        </Link>
      </div>
    )
  }

  const isSelfPurchased = order.status === "self-purchased"

  return (
    <div className="container mx-auto px-4 py-6 sm:py-8">
      <PrintDocument
        title={isSelfPurchased ? order.name : order.name}
        subtitle={`${format(new Date(order.date), "MMMM d, yyyy")} · ${STATUS_TEXT[order.status] ?? "Pending"}`}
        note="Sample order from the Vela demo. Prices are indicative."
      >
        <table className="mb-4 w-full border-collapse text-[10.5pt]">
          <thead>
            <tr className="border-b-2 border-black text-left">
              <th className="py-1.5 pr-2">Item</th>
              <th className="py-1.5 pr-2">Store</th>
              <th className="py-1.5 pr-2 text-center">Qty</th>
              <th className="py-1.5 pr-2 text-right">Price</th>
              <th className="py-1.5 text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item: any) => {
              const unit = item.price || (item.prices && item.prices[0]?.price) || 0
              return (
                <tr key={item.id} className="border-b break-inside-avoid">
                  <td className="py-1.5 pr-2">{item.name}</td>
                  <td className="py-1.5 pr-2">{item.selectedStore}</td>
                  <td className="py-1.5 pr-2 text-center">{item.quantity}</td>
                  <td className="py-1.5 pr-2 text-right">€{unit.toFixed(2)}</td>
                  <td className="py-1.5 text-right">€{(unit * item.quantity).toFixed(2)}</td>
                </tr>
              )
            })}
          </tbody>
          <tfoot>
            {!isSelfPurchased && (
              <tr>
                <td colSpan={4} className="pt-2 text-right">Delivery</td>
                <td className="pt-2 text-right">€0.00</td>
              </tr>
            )}
            <tr className="font-bold">
              <td colSpan={4} className="pt-2 text-right">Total</td>
              <td className="pt-2 text-right">€{order.total.toFixed(2)}</td>
            </tr>
          </tfoot>
        </table>

        {!isSelfPurchased && order.deliveryDetails && (
          <section className="mb-4 break-inside-avoid">
            <h2 className="mb-1 border-b pb-1 text-[12pt] font-bold">Delivery</h2>
            <p>
              {order.deliveryDetails.deliveryService === "store-pickup"
                ? `Store pickup from ${order.items[0].selectedStore}`
                : `Delivery via ${order.deliveryDetails.deliveryService}`}
              {" · "}
              {format(new Date(order.deliveryDetails.deliveryTime), "MMMM d, yyyy 'at' h:mm a")}
            </p>
            <p>
              {order.deliveryDetails.name}, {order.deliveryDetails.phone}
            </p>
            <p>
              {order.deliveryDetails.address}, {order.deliveryDetails.postalCode} {order.deliveryDetails.city}
            </p>
            {order.deliveryDetails.instructions && <p>Note: {order.deliveryDetails.instructions}</p>}
          </section>
        )}

        {isSelfPurchased && (
          <section className="mb-4 break-inside-avoid">
            <h2 className="mb-1 border-b pb-1 text-[12pt] font-bold">Shopping details</h2>
            <p>Self-purchased at various stores.</p>
            {order.completedAt && <p>Completed on {format(new Date(order.completedAt), "MMMM d, yyyy 'at' h:mm a")}</p>}
            {order.notes && <p>Notes: {order.notes}</p>}
          </section>
        )}
      </PrintDocument>

      <Link href="/orders" className="inline-flex items-center text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to orders
      </Link>

      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl flex items-center gap-2">
              <ShoppingBag className="h-8 w-8" />
              {isSelfPurchased ? order.name : order.name}
            </h1>
            <div className="flex items-center gap-2 text-muted-foreground mt-1">
              <Calendar className="h-4 w-4" />
              <span>{format(new Date(order.date), "MMMM d, yyyy")}</span>
              <Clock className="h-4 w-4 ml-2" />
              <span>{format(new Date(order.date), "h:mm a")}</span>
            </div>
          </div>
          {getStatusBadge(order.status)}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="md:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Items</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {order.items.map((item: any) => (
                    <div key={item.id} className="flex items-center gap-4 border-b pb-4 last:border-0 last:pb-0">
                      <div className="relative h-16 w-16 flex-shrink-0">
                        <Image
                          src={item.image || "/placeholder.svg"}
                          alt={item.name}
                          fill
                          className="object-cover rounded-xl"
                        />
                      </div>
                      <div className="flex-1">
                        <Link href={`/product/${item.productId}`} className="font-medium hover:text-green-600">
                          {item.name}
                        </Link>
                        <div className="text-sm text-muted-foreground">
                          {item.selectedStore} • Quantity: {item.quantity}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold">
                          €{((item.price || (item.prices && item.prices[0].price) || 0) * item.quantity).toFixed(2)}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          €{(item.price || (item.prices && item.prices[0].price) || 0).toFixed(2)} each
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 pt-4 border-t">
                  <div className="flex justify-between text-sm">
                    <span>Subtotal</span>
                    <span>€{order.total.toFixed(2)}</span>
                  </div>
                  {!isSelfPurchased && (
                    <div className="flex justify-between text-sm mt-1">
                      <span>Delivery Fee</span>
                      <span>€0.00</span>
                    </div>
                  )}
                  <Separator className="my-2" />
                  <div className="flex justify-between font-bold">
                    <span>Total</span>
                    <span>€{order.total.toFixed(2)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Notes section for self-purchased orders */}
            {isSelfPurchased && order.notes && (
              <Card className="mt-4">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-green-600" /> Notes
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{order.notes}</p>
                </CardContent>
              </Card>
            )}
          </div>

          <div>
            <Card>
              <CardHeader>
                <CardTitle>{isSelfPurchased ? "Shopping Information" : "Delivery Information"}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {isSelfPurchased ? (
                  <div>
                    <h3 className="font-medium flex items-center gap-1 mb-1">
                      <ShoppingCart className="h-4 w-4 text-green-600" /> Shopping Details
                    </h3>
                    <p>Self-purchased at various stores</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Created on {format(new Date(order.date), "MMMM d, yyyy")}
                    </p>
                    {order.completedAt && (
                      <p className="text-sm text-muted-foreground mt-1">
                        Completed on {format(new Date(order.completedAt), "MMMM d, yyyy 'at' h:mm a")}
                      </p>
                    )}
                  </div>
                ) : (
                  <>
                    <div>
                      <h3 className="font-medium flex items-center gap-1 mb-1">
                        <Truck className="h-4 w-4 text-green-600" /> Delivery Method
                      </h3>
                      <p>
                        {order.deliveryDetails.deliveryService === "store-pickup"
                          ? `Store pickup from ${order.items[0].selectedStore}`
                          : `Delivery via ${order.deliveryDetails.deliveryService}`}
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        {format(new Date(order.deliveryDetails.deliveryTime), "MMMM d, yyyy 'at' h:mm a")}
                      </p>
                    </div>

                    <Separator />

                    <div>
                      <h3 className="font-medium flex items-center gap-1 mb-1">
                        <User className="h-4 w-4 text-green-600" /> Contact Information
                      </h3>
                      <p>{order.deliveryDetails.name}</p>
                      <p className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                        <Phone className="h-3 w-3" /> {order.deliveryDetails.phone}
                      </p>
                    </div>

                    <Separator />

                    <div>
                      <h3 className="font-medium flex items-center gap-1 mb-1">
                        <MapPin className="h-4 w-4 text-green-600" /> Address
                      </h3>
                      <p>{order.deliveryDetails.address}</p>
                      <p>
                        {order.deliveryDetails.city}, {order.deliveryDetails.postalCode}
                      </p>
                      {order.deliveryDetails.instructions && (
                        <p className="text-sm text-muted-foreground mt-1">Note: {order.deliveryDetails.instructions}</p>
                      )}
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            <div className="mt-4 space-y-2">
              {order.status === "processing" || order.status === "pending" ? (
                <>
                  <Button className="w-full bg-green-600 hover:bg-green-700" onClick={markReceived}>
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Mark as received
                  </Button>
                  <Button variant="outline" className="w-full text-red-600" onClick={cancelOrder}>
                    <XCircle className="mr-2 h-4 w-4" />
                    Cancel order
                  </Button>
                </>
              ) : null}
              <Button
                variant="outline"
                className="w-full flex items-center justify-center gap-2"
                onClick={handleDuplicateList}
              >
                <Copy className="h-4 w-4" />
                Duplicate List
              </Button>

              <Button
                variant="outline"
                className="w-full flex items-center justify-center gap-2"
                onClick={() => window.print()}
              >
                <Download className="h-4 w-4" />
                Print Details
              </Button>

              <Button
                variant="outline"
                className="w-full flex items-center justify-center gap-2"
                onClick={() => {
                  // Share functionality
                  if (navigator.share) {
                    navigator
                      .share({
                        title: isSelfPurchased ? order.name : order.name,
                        text: `Check out my ${isSelfPurchased ? "shopping list" : "order"} with ${order.items.length} items totaling €${order.total.toFixed(2)}`,
                        url: window.location.href,
                      })
                      .catch((err) => {
                        toast({
                          title: "Sharing failed",
                          description: "Could not share this order",
                        })
                      })
                  } else {
                    // Fallback for browsers that don't support the Web Share API
                    navigator.clipboard.writeText(window.location.href)
                    toast({
                      title: "Link copied",
                      description: "Order link copied to clipboard",
                    })
                  }
                }}
              >
                <Share2 className="h-4 w-4" />
                Share
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
