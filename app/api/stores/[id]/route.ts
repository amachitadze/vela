import { NextResponse } from "next/server"
import { getStorePage } from "@/lib/server/promo-repo"

export const dynamic = "force-dynamic"

/** Public store page data. The URL id may be "mercadona" or the older "mercadona-1" form. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const storeId = id.toLowerCase().replace(/-\d+$/, "")
  try {
    const data = await getStorePage(storeId)
    if (!data) return NextResponse.json({ ok: false, reason: "not_found" }, { status: 404 })
    return NextResponse.json({ ok: true, ...data })
  } catch {
    return NextResponse.json({ ok: false, reason: "error" }, { status: 500 })
  }
}
