import { NextResponse } from "next/server"
import { getPublicPromo } from "@/lib/server/promo-repo"

export const dynamic = "force-dynamic"

/** Public: running sponsored campaigns and offers (no budgets). */
export async function GET() {
  try {
    return NextResponse.json({ ok: true, ...(await getPublicPromo()) })
  } catch {
    return NextResponse.json({ ok: false, campaigns: [], offers: [] })
  }
}
