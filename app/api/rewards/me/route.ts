import { NextResponse } from "next/server"

// Mock user rewards data
const userRewards = {
  userId: "user123",
  availableCashback: 12.5,
  totalEarned: 18.5,
  totalWithdrawn: 6.0,
  receipts: [
    {
      id: "r1",
      offerId: "1",
      offerTitle: "Olive Oil Extra Virgin",
      amount: 2.0,
      submittedAt: "2023-06-15T10:30:00Z",
      status: "approved",
      receiptUrl: "/placeholder.svg?height=200&width=200",
    },
    {
      id: "r2",
      offerId: "3",
      offerTitle: "Organic Milk",
      amount: 1.5,
      submittedAt: "2023-06-10T14:45:00Z",
      status: "approved",
      receiptUrl: "/placeholder.svg?height=200&width=200",
    },
    {
      id: "r3",
      offerId: "5",
      offerTitle: "Free-Range Eggs",
      amount: 1.0,
      submittedAt: "2023-06-05T09:15:00Z",
      status: "approved",
      receiptUrl: "/placeholder.svg?height=200&width=200",
    },
    {
      id: "r4",
      offerId: "6",
      offerTitle: "Organic Vegetables",
      amount: 3.0,
      submittedAt: "2023-06-01T16:20:00Z",
      status: "pending",
      receiptUrl: "/placeholder.svg?height=200&width=200",
    },
    {
      id: "r5",
      offerId: "4",
      offerTitle: "Whole Grain Bread",
      amount: 2.0,
      submittedAt: "2023-05-28T11:10:00Z",
      status: "rejected",
      receiptUrl: "/placeholder.svg?height=200&width=200",
    },
  ],
}

export async function GET() {
  // In a real implementation, you would:
  // 1. Authenticate the user
  // 2. Fetch the user's rewards from your database

  return NextResponse.json(userRewards)
}
