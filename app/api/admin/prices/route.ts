import { NextResponse } from "next/server"
import { z } from "zod"
import { canEditStore, getAdminSession } from "@/lib/server/auth"
import { upsertPrice } from "@/lib/server/repo"

const money = z.number().nonnegative().max(100000).nullable()
const Body = z
  .object({
    productId: z.string().min(1).max(100),
    storeId: z.string().min(1).max(50),
    price: money,
    originalPrice: money,
    inStock: z.boolean(),
  })
  .refine((b) => b.originalPrice === null || b.price === null || b.originalPrice > b.price, {
    message: "originalPrice must be higher than price",
  })

export async function PUT(request: Request) {
  const session = await getAdminSession()
  if (!session) return NextResponse.json({ ok: false, reason: "unauthenticated" }, { status: 401 })

  const parsed = Body.safeParse(await request.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json({ ok: false, reason: "invalid", issues: parsed.error.issues }, { status: 400 })
  }
  if (!canEditStore(session, parsed.data.storeId)) {
    return NextResponse.json({ ok: false, reason: "forbidden" }, { status: 403 })
  }

  await upsertPrice(session, parsed.data)
  return NextResponse.json({ ok: true })
}
