"use client"

import { useState } from "react"
import Link from "next/link"
import { format } from "date-fns"
import { ArrowRight, ShoppingBag, Calendar, Clock, Truck, CheckCircle, XCircle } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

// Mock orders for demonstration
const mockOrders = [
  {
    id: "order-1",
    date: "2023-04-15T10:30:00Z",
    items: [
      {
        id: "1-1",
        name: "Olive Oil Extra Virgin",
        image: "/placeholder.svg?height=200&width=200",
        quantity: 1,
        selectedStore: "Mercadona",
        price: 6.49,
      },
      {
        id: "2-1",
        name: "Fresh Avocados (Pack of 4)",
        image: "/placeholder.svg?height=200&width=200",
        quantity: 2,
        selectedStore: "Lidl",
        price: 3.49,
      },
    ],
    total: 13.47,
    status: "delivered",
  },
  {
    id: "order-2",
    date: "2023-04-10T15:45:00Z",
    items: [
      {
        id: "3-2",
        name: "Serrano Ham (100g)",
        image: "/placeholder.svg?height=200&width=200",
        quantity: 1,
        selectedStore: "Carrefour",
        price: 5.99,
      },
    ],
    total: 5.99,
    status: "processing",
  },
]

// Mock self-purchased orders
const mockSelfPurchased = [
  {
    id: "self-1",
    name: "Weekly Groceries",
    date: "2023-04-20T14:20:00Z",
    items: [
      {
        id: "4-1",
        name: "Milk (1L)",
        image: "/placeholder.svg?height=200&width=200",
        quantity: 2,
        selectedStore: "Mercadona",
        price: 1.19,
      },
      {
        id: "5-1",
        name: "Bread",
        image: "/placeholder.svg?height=200&width=200",
        quantity: 1,
        selectedStore: "Mercadona",
        price: 0.89,
      },
      {
        id: "6-1",
        name: "Eggs (12)",
        image: "/placeholder.svg?height=200&width=200",
        quantity: 1,
        selectedStore: "Lidl",
        price: 2.29,
      },
    ],
    total: 5.56,
    status: "self-purchased",
  },
  {
    id: "self-2",
    name: "Weekend Shopping",
    date: "2023-04-18T11:15:00Z",
    items: [
      {
        id: "7-2",
        name: "Chicken Breast (500g)",
        image: "/placeholder.svg?height=200&width=200",
        quantity: 1,
        selectedStore: "Carrefour",
        price: 4.99,
      },
      {
        id: "8-2",
        name: "Potatoes (2kg)",
        image: "/placeholder.svg?height=200&width=200",
        quantity: 1,
        selectedStore: "Carrefour",
        price: 2.49,
      },
    ],
    total: 7.48,
    status: "self-purchased",
  },
]

const getStatusBadge = (status: string) => {
  switch (status) {
    case "delivered":
      return (
        <Badge className="bg-green-100 text-green-700 hover:bg-green-200">
          <CheckCircle className="h-3 w-3 mr-1" /> Delivered
        </Badge>
      )
    case "processing":
      return (
        <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-200">
          <Truck className="h-3 w-3 mr-1" /> Processing
        </Badge>
      )
    case "self-purchased":
      return (
        <Badge className="bg-purple-100 text-purple-700 hover:bg-purple-200">
          <CheckCircle className="h-3 w-3 mr-1" /> Completed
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

export default function OrdersPage() {
  const [activeTab, setActiveTab] = useState("self-purchased")

  const filteredOrders = mockOrders.filter((order) => {
    if (activeTab === "delivered") return order.status === "delivered"
    if (activeTab === "processing") return order.status === "processing"
    return false
  })

  return (
    <div className="container mx-auto px-4 py-6 sm:py-8">
      <h1 className="mb-6 flex items-center gap-3 text-3xl font-bold tracking-tight sm:text-4xl"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-green-600 text-white shadow-primary-glow"><ShoppingBag className="h-6 w-6" aria-hidden="true" /></span>My Orders</h1>

      <Tabs defaultValue="self-purchased" className="w-full" onValueChange={setActiveTab}>
        <TabsList className="mb-8 grid h-auto w-full grid-cols-3">
          <TabsTrigger value="self-purchased">Self-Purchased</TabsTrigger>
          <TabsTrigger value="delivered">Delivered</TabsTrigger>
          <TabsTrigger value="processing">Processing</TabsTrigger>
        </TabsList>

        <TabsContent value="self-purchased">
          {mockSelfPurchased.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {mockSelfPurchased.map((order) => (
                <Card key={order.id} className="overflow-hidden rounded-2xl transition-shadow hover:shadow-card-hover">
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-lg">{order.name}</CardTitle>
                      {getStatusBadge(order.status)}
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
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <ShoppingBag className="h-12 w-12 mx-auto text-muted-foreground" />
              <h3 className="mt-4 text-lg font-medium">No self-purchased orders yet</h3>
              <p className="mt-2 text-muted-foreground">Complete a shopping list to see it here</p>
              <Link href="/list">
                <Button className="mt-4">Create Shopping List</Button>
              </Link>
            </div>
          )}
        </TabsContent>

        <TabsContent value="delivered">
          {filteredOrders.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredOrders.map((order) => (
                <Card key={order.id} className="overflow-hidden rounded-2xl transition-shadow hover:shadow-card-hover">
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-lg">Order #{order.id.split("-")[1]}</CardTitle>
                      {getStatusBadge(order.status)}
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
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Truck className="h-12 w-12 mx-auto text-muted-foreground" />
              <h3 className="mt-4 text-lg font-medium">No delivered orders</h3>
              <p className="mt-2 text-muted-foreground">Your delivered orders will appear here</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="processing">
          {filteredOrders.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredOrders.map((order) => (
                <Card key={order.id} className="overflow-hidden rounded-2xl transition-shadow hover:shadow-card-hover">
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-lg">Order #{order.id.split("-")[1]}</CardTitle>
                      {getStatusBadge(order.status)}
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
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Clock className="h-12 w-12 mx-auto text-muted-foreground" />
              <h3 className="mt-4 text-lg font-medium">No processing orders</h3>
              <p className="mt-2 text-muted-foreground">Your orders in progress will appear here</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
