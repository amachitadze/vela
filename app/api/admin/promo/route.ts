import { NextResponse } from "next/server"
import { z } from "zod"
import { canEditStore, getAdminSession } from "@/lib/server/auth"
import {
  createCampaign, createOffer, endOffer, getCampaignStore, getOfferStore, getPromoState,
  setCampaignStatus, setPlan, simulate,
} from "@/lib/server/promo-repo"

export const dynamic = "force-dynamic"

const storeId = z.string().min(1).max(50)
const Action = z.discriminatedUnion("action", [
  z.object({ action: z.literal("plan"), storeId, plan: z.enum(["basic", "growth", "premium"]) }),
  z.object({
    action: z.literal("campaign.create"),
    storeId,
    placement: z.enum(["search_top", "recipe_slot", "home_banner"]),
    productId: z.string().min(1).max(100).nullable(),
    productQuery: z.string().trim().min(1).max(120),
    offerText: z.string().trim().max(120),
    budget: z.number().min(5).max(100000),
    days: z.number().int().min(1).max(90),
  }),
  z.object({ action: z.literal("campaign.status"), id: z.string().min(1).max(40), status: z.enum(["active", "paused", "ended"]) }),
  z.object({
    action: z.literal("offer.start"),
    storeId,
    productId: z.string().min(1).max(100),
    percent: z.number().int().min(1).max(90),
    days: z.number().int().min(1).max(60),
  }),
  z.object({ action: z.literal("offer.end"), id: z.string().min(1).max(40) }),
  z.object({ action: z.literal("simulate"), storeId, visitors: z.number().int().min(1).max(500) }),
])

/** Promotion state: a store account gets its own store, the super admin gets the whole site (or one store via ?store=). */
export async function GET(request: Request) {
  const session = await getAdminSession()
  if (!session) return NextResponse.json({ ok: false, reason: "unauthenticated" }, { status: 401 })
  const requested = new URL(request.url).searchParams.get("store")
  let scope: string | null
  if (session.role === "super_admin") scope = requested
  else if (session.storeId) scope = session.storeId
  else return NextResponse.json({ ok: false, reason: "forbidden" }, { status: 403 })
  return NextResponse.json({ ok: true, scope, ...(await getPromoState(scope)) })
}

export async function POST(request: Request) {
  const session = await getAdminSession()
  if (!session) return NextResponse.json({ ok: false, reason: "unauthenticated" }, { status: 401 })
  const parsed = Action.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ ok: false, reason: "invalid", issues: parsed.error.issues }, { status: 400 })
  const a = parsed.data

  // Work out which store the action touches, then check the caller may edit it.
  let target: string | null
  if (a.action === "campaign.status") target = await getCampaignStore(a.id)
  else if (a.action === "offer.end") target = await getOfferStore(a.id)
  else target = a.storeId
  if (!target) return NextResponse.json({ ok: false, reason: "not_found" }, { status: 404 })
  if (!canEditStore(session, target)) return NextResponse.json({ ok: false, reason: "forbidden" }, { status: 403 })

  switch (a.action) {
    case "plan":
      await setPlan(session, a.storeId, a.plan)
      return NextResponse.json({ ok: true })
    case "campaign.create": {
      const r = await createCampaign(session, a)
      return NextResponse.json(r, { status: r.ok ? 200 : 422 })
    }
    case "campaign.status":
      await setCampaignStatus(session, a.id, a.status)
      return NextResponse.json({ ok: true })
    case "offer.start": {
      const r = await createOffer(session, a)
      return NextResponse.json(r, { status: r.ok ? 200 : 422 })
    }
    case "offer.end":
      await endOffer(session, a.id)
      return NextResponse.json({ ok: true })
    case "simulate":
      return NextResponse.json({ ok: true, ...(await simulate(session, a.storeId, a.visitors)) })
  }
}
