import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const offerId = formData.get("offerId") as string
    const receiptFile = formData.get("receipt") as File

    if (!offerId || !receiptFile) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // In a real implementation, you would:
    // 1. Upload the file to a storage service (e.g., AWS S3)
    // 2. Store the receipt information in your database
    // 3. Queue the receipt for review

    // For this demo, we'll simulate a successful upload
    const receiptId = `receipt_${Date.now()}`

    return NextResponse.json({
      success: true,
      receiptId,
      message: "Receipt uploaded successfully and queued for review",
      status: "pending",
    })
  } catch (error) {
    console.error("Error uploading receipt:", error)
    return NextResponse.json({ error: "Failed to upload receipt" }, { status: 500 })
  }
}
