"use client"

import { useMemo } from "react"
import Link from "next/link"
import { format } from "date-fns"
import { ArrowRight, ShoppingBag, Calendar, Clock, Truck, CheckCircle, XCircle } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useAppStore, type Order } from "@/lib/store"
import { usePersistHydrated } from "@/hooks/use-persist-hydrated"

const orderTitle = (o: Order) => o.name || `Order #${o.id.replace("order-", "").slice(-5)}`

const getStatusBadge = (o: Order) => {
  if (o.isSelfPurchase) {
    return (
      <Badge className="bg-purple-100 text-purple-700 hover:bg-purple-200">
        <CheckCircle className="h-3 w-3 mr-1" /> Completed
      </Badge>
    )
  }
  switch (o.status) {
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

function OrderCard({ order }: { order: Order }) {
  return (
    <Card className="overflow-hidden rounded-2xl transition-shadow hover:shadow-card-hover">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start gap-2">
          <CardTitle className="text-lg">{orderTitle(order)}</CardTitle>
          {getStatusBadge(order)}
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-2 text-muted-foreground text-sm mb-4">
          <Calendar className="h-4 w-4" />
          <span>{format(new Date(order.date), "MMMM d, yyyy")}</span>
        </div>
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Total Items:</span>
            <span className="font-medium">{order.items.length}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span>Total Amount:</span>
            <span className="font-medium">€{order.total.toFixed(2)}</span>
          </div>
        </div>
      </CardContent>
      <CardFooter className="border-t pt-4">
        <Link href={`/orders/${order.id}`} className="w-full">
          <Button variant="outline" className="w-full">
            View Order Details
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </Link>
      </CardFooter>
    </Card>
  )
}

const EMPTY = {
  "self-purchased": { icon: ShoppingBag, title: "No self-purchased orders yet", text: "Tick off every item on a saved list and it is moved here." },
  processing: { icon: Clock, title: "No orders in progress", text: "Orders you place for delivery or pickup appear here until you receive them." },
  delivered: { icon: Truck, title: "No received orders", text: "Orders you mark as received appear here." },
  cancelled: { icon: XCircle, title: "No cancelled orders", text: "Orders you cancel appear here." },
} as const

export default function OrdersPage() {
  const orders = useAppStore((s) => s.orders)
  const ready = usePersistHydrated(useAppStore)

  const groups = useMemo(() => {
    const newestFirst = [...orders].sort((a, b) => +new Date(b.date) - +new Date(a.date))
    return {
      "self-purchased": newestFirst.filter((o) => o.isSelfPurchase),
      processing: newestFirst.filter((o) => !o.isSelfPurchase && (o.status === "processing" || o.status === "pending")),
      delivered: newestFirst.filter((o) => !o.isSelfPurchase && o.status === "delivered"),
      cancelled: newestFirst.filter((o) => !o.isSelfPurchase && o.status === "cancelled"),
    }
  }, [orders])

  const tabs = [
    ["self-purchased", "Self-Purchased"],
    ["processing", "Processing"],
    ["delivered", "Received"],
    ["cancelled", "Cancelled"],
  ] as const

  // Open on the tab that has something to show
  const firstWithOrders = tabs.find(([k]) => groups[k].length > 0)?.[0] ?? "self-purchased"

  return (
    <div className="container mx-auto px-4 py-6 sm:py-8">
      <h1 className="mb-6 flex items-center gap-3 text-3xl font-bold tracking-tight sm:text-4xl">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-green-600 text-white shadow-primary-glow">
          <ShoppingBag className="h-6 w-6" aria-hidden="true" />
        </span>
        My Orders
      </h1>

      {!ready ? (
        <div className="h-40 animate-pulse rounded-2xl bg-muted" aria-label="Loading" />
      ) : (
        <Tabs key={firstWithOrders} defaultValue={firstWithOrders} className="w-full">
          <TabsList className="mb-8 grid h-auto w-full grid-cols-2 sm:grid-cols-4">
            {tabs.map(([key, label]) => (
              <TabsTrigger key={key} value={key}>
                {label}
                {groups[key].length > 0 && <span className="ml-1.5 text-xs text-muted-foreground">({groups[key].length})</span>}
              </TabsTrigger>
            ))}
          </TabsList>

          {tabs.map(([key]) => {
            const Empty = EMPTY[key]
            return (
              <TabsContent key={key} value={key}>
                {groups[key].length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {groups[key].map((order) => (
                      <OrderCard key={order.id} order={order} />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Empty.icon className="h-12 w-12 mx-auto text-muted-foreground" />
                    <h3 className="mt-4 text-lg font-medium">{Empty.title}</h3>
                    <p className="mt-2 text-muted-foreground">{Empty.text}</p>
                    {key === "self-purchased" && (
                      <Link href="/saved-lists">
                        <Button className="mt-4">Go to My Lists</Button>
                      </Link>
                    )}
                  </div>
                )}
              </TabsContent>
            )
          })}
        </Tabs>
      )}
    </div>
  )
}
