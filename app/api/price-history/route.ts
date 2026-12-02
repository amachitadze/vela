import { NextResponse } from "next/server"
import { hasDatabase } from "@/lib/server/db"
import { getPriceHistory } from "@/lib/server/repo"

export const dynamic = "force-dynamic"

/** Public: recorded price changes for a product (prices and dates only). */
export async function GET(request: Request) {
  const productId = new URL(request.url).searchParams.get("productId") ?? ""
  if (!productId || productId.length > 100) return NextResponse.json({ points: [] }, { status: 400 })
  if (!hasDatabase()) return NextResponse.json({ points: [] })
  const points = await getPriceHistory(productId)
  return NextResponse.json({ points }, { headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=120" } })
}
