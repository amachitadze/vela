"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { ArrowLeft, Download, CreditCard, AlertCircle } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useTranslation } from "@/lib/translations"

// Mock data - in a real app, this would come from an API
const mockRewardsData = {
  availableCashback: 12.5,
  totalEarned: 18.5,
  totalWithdrawn: 6.0,
  receipts: [
    {
      id: "r1",
      offerTitle: "Olive Oil Extra Virgin",
      amount: 2.0,
      submittedAt: "2023-06-15T10:30:00Z",
      status: "approved",
      receiptUrl: "/placeholder.svg?height=200&width=200",
    },
    {
      id: "r2",
      offerTitle: "Organic Milk",
      amount: 1.5,
      submittedAt: "2023-06-10T14:45:00Z",
      status: "approved",
      receiptUrl: "/placeholder.svg?height=200&width=200",
    },
    {
      id: "r3",
      offerTitle: "Free-Range Eggs",
      amount: 1.0,
      submittedAt: "2023-06-05T09:15:00Z",
      status: "approved",
      receiptUrl: "/placeholder.svg?height=200&width=200",
    },
    {
      id: "r4",
      offerTitle: "Organic Vegetables",
      amount: 3.0,
      submittedAt: "2023-06-01T16:20:00Z",
      status: "pending",
      receiptUrl: "/placeholder.svg?height=200&width=200",
    },
    {
      id: "r5",
      offerTitle: "Whole Grain Bread",
      amount: 2.0,
      submittedAt: "2023-05-28T11:10:00Z",
      status: "rejected",
      receiptUrl: "/placeholder.svg?height=200&width=200",
    },
  ],
}

export default function RewardsPage() {
  const { t } = useTranslation()
  const [rewardsData, setRewardsData] = useState(mockRewardsData)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Simulate API call
    const fetchRewards = async () => {
      try {
        // In a real app, fetch from API
        // const response = await fetch('/api/rewards/me')
        // const data = await response.json()
        // setRewardsData(data)

        // Simulate loading
        setTimeout(() => {
          setRewardsData(mockRewardsData)
          setIsLoading(false)
        }, 1000)
      } catch (error) {
        console.error("Error fetching rewards:", error)
        setIsLoading(false)
      }
    }

    fetchRewards()
  }, [])

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Link href="/deals" className="inline-flex items-center text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="mr-2 h-4 w-4" />
        {t("common.back")}
      </Link>

      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2 font-heading">My Rewards</h1>
        <p className="text-muted-foreground">Track your cashback and manage your rewards</p>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Available Cashback</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary">€{rewardsData.availableCashback.toFixed(2)}</div>
                <Button className="mt-4 w-full">
                  <CreditCard className="mr-2 h-4 w-4" />
                  Withdraw to Bank
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Earned</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">€{rewardsData.totalEarned.toFixed(2)}</div>
                <p className="text-xs text-muted-foreground mt-4">Lifetime cashback earnings</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Withdrawn</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">€{rewardsData.totalWithdrawn.toFixed(2)}</div>
                <p className="text-xs text-muted-foreground mt-4">Lifetime cashback withdrawals</p>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="all" className="mb-8">
            <TabsList>
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="approved">Approved</TabsTrigger>
              <TabsTrigger value="pending">Pending</TabsTrigger>
              <TabsTrigger value="rejected">Rejected</TabsTrigger>
            </TabsList>

            <TabsContent value="all" className="mt-6">
              <div className="space-y-4">
                {rewardsData.receipts.map((receipt) => (
                  <ReceiptItem key={receipt.id} receipt={receipt} />
                ))}
              </div>
            </TabsContent>

            <TabsContent value="approved" className="mt-6">
              <div className="space-y-4">
                {rewardsData.receipts
                  .filter((receipt) => receipt.status === "approved")
                  .map((receipt) => (
                    <ReceiptItem key={receipt.id} receipt={receipt} />
                  ))}
              </div>
            </TabsContent>

            <TabsContent value="pending" className="mt-6">
              <div className="space-y-4">
                {rewardsData.receipts
                  .filter((receipt) => receipt.status === "pending")
                  .map((receipt) => (
                    <ReceiptItem key={receipt.id} receipt={receipt} />
                  ))}
              </div>
            </TabsContent>

            <TabsContent value="rejected" className="mt-6">
              <div className="space-y-4">
                {rewardsData.receipts
                  .filter((receipt) => receipt.status === "rejected")
                  .map((receipt) => (
                    <ReceiptItem key={receipt.id} receipt={receipt} />
                  ))}
              </div>
            </TabsContent>
          </Tabs>
        </>
      )}
    </div>
  )
}

interface ReceiptItemProps {
  receipt: {
    id: string
    offerTitle: string
    amount: number
    submittedAt: string
    status: string
    receiptUrl: string
  }
}

function ReceiptItem({ receipt }: ReceiptItemProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="relative h-12 w-12 rounded-md overflow-hidden bg-neutral-100">
              <Image
                src={receipt.receiptUrl || "/placeholder.svg"}
                alt={receipt.offerTitle}
                fill
                className="object-cover"
              />
            </div>
            <div>
              <h3 className="font-medium">{receipt.offerTitle}</h3>
              <p className="text-sm text-muted-foreground">Submitted on {formatDate(receipt.submittedAt)}</p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="text-right">
              <div className="font-bold">€{receipt.amount.toFixed(2)}</div>
              <Badge
                className={
                  receipt.status === "approved"
                    ? "bg-green-100 text-green-800"
                    : receipt.status === "pending"
                      ? "bg-yellow-100 text-yellow-800"
                      : "bg-red-100 text-red-800"
                }
              >
                {receipt.status.charAt(0).toUpperCase() + receipt.status.slice(1)}
              </Badge>
            </div>

            <Button variant="ghost" size="icon">
              <Download className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {receipt.status === "rejected" && (
          <div className="mt-3 p-2 bg-red-50 rounded-md flex items-start space-x-2">
            <AlertCircle className="h-4 w-4 text-red-500 mt-0.5" />
            <p className="text-xs text-red-800">
              This receipt was rejected because the product could not be verified. Please ensure the receipt clearly
              shows the product and price.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
