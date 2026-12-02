import { NextResponse } from "next/server"
import { z } from "zod"
import { getAdminSession } from "@/lib/server/auth"
import { createProduct, listProducts } from "@/lib/server/repo"

export const dynamic = "force-dynamic"

const CATEGORIES = [
  "fruits", "vegetables", "meat", "fish", "dairy", "bakery", "drinks", "eggs", "wine", "oils", "pantry", "snacks",
] as const

const Body = z.object({
  name: z.string().trim().min(2).max(160),
  category: z.enum(CATEGORIES),
  brand: z.string().trim().max(120).optional().nullable(),
  size: z.string().trim().max(60).optional().nullable(),
  barcode: z.string().trim().regex(/^\d{6,14}$/).optional().nullable().or(z.literal("")),
  imageUrl: z.string().trim().url().startsWith("https://").max(500).optional().nullable().or(z.literal("")),
  description: z.string().trim().max(1000).optional().nullable(),
})

/** Admin view: all products with every store's price row (including empty ones). */
export async function GET() {
  const session = await getAdminSession()
  if (!session) return NextResponse.json({ ok: false, reason: "unauthenticated" }, { status: 401 })
  return NextResponse.json({ ok: true, products: await listProducts() })
}

export async function POST(request: Request) {
  const session = await getAdminSession()
  if (!session) return NextResponse.json({ ok: false, reason: "unauthenticated" }, { status: 401 })

  const parsed = Body.safeParse(await request.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json({ ok: false, reason: "invalid", issues: parsed.error.issues }, { status: 400 })
  }
  try {
    const id = await createProduct(session, parsed.data)
    return NextResponse.json({ ok: true, id })
  } catch (e: any) {
    if (String(e?.message || "").includes("products_barcode_key")) {
      return NextResponse.json({ ok: false, reason: "duplicate_barcode" }, { status: 409 })
    }
    throw e
  }
}
