import "server-only"
import { randomUUID } from "node:crypto"
import { getSql } from "@/lib/server/db"
import { logActivity } from "@/lib/server/repo"
import type { AdminSession } from "@/lib/server/auth"
import { PLACEMENTS, PLANS, planAtLeast, type PlacementId, type PlanId } from "@/lib/promo"

export type CampaignStatus = "active" | "paused" | "ended"

export interface CampaignRow {
  id: string
  storeId: string
  store: string
  placement: PlacementId
  productId: string | null
  productQuery: string
  offerText: string
  budget: number
  spent: number
  days: number
  status: CampaignStatus
  impressions: number
  clicks: number
  cartAdds: number
  demo: boolean
  createdAt: string
}

export interface OfferRow {
  id: string
  storeId: string
  store: string
  productId: string
  productName: string
  percent: number
  oldPrice: number
  newPrice: number
  endsAt: string
  status: "active" | "ended"
  createdAt: string
}

export interface PurchaseRow {
  id: number
  storeId: string
  store: string
  plan: PlanId
  price: number
  at: string
}

const n = (v: unknown) => Number(v ?? 0)
const cpcOf = (p: PlacementId) => PLACEMENTS.find((x) => x.id === p)!.cpc
const planPrice = (p: PlanId) => PLANS.find((x) => x.id === p)!.price

function toCampaign(r: any): CampaignRow {
  return {
    id: r.id,
    storeId: r.store_id,
    store: r.store_name,
    placement: r.placement,
    productId: r.product_id,
    productQuery: r.product_query,
    offerText: r.offer_text,
    budget: n(r.budget),
    spent: n(r.spent),
    days: n(r.days),
    status: r.status,
    impressions: n(r.impressions),
    clicks: n(r.clicks),
    cartAdds: n(r.cart_adds),
    demo: r.is_demo,
    createdAt: new Date(r.created_at).toISOString(),
  }
}

function toOffer(r: any): OfferRow {
  return {
    id: r.id,
    storeId: r.store_id,
    store: r.store_name,
    productId: r.product_id,
    productName: r.product_name,
    percent: n(r.percent),
    oldPrice: n(r.old_price),
    newPrice: n(r.new_price),
    endsAt: new Date(r.ends_at).toISOString(),
    status: r.status,
    createdAt: new Date(r.created_at).toISOString(),
  }
}

/** Restores the original price of an offer and marks it ended. Only restores if the price was not changed since. */
async function closeOffer(id: string) {
  const sql = getSql()
  const rows = await sql`UPDATE offers SET status = 'ended', ended_at = now()
                         WHERE id = ${id} AND status = 'active' RETURNING *`
  const o = rows[0]
  if (!o) return null
  await sql`UPDATE prices SET price = ${o.old_price}, original_price = ${o.old_original}, updated_at = now()
            WHERE product_id = ${o.product_id} AND store_id = ${o.store_id} AND price = ${o.new_price}`
  return o
}

/** Ends campaigns and offers whose time ran out. Cheap enough to run on each read. */
async function expire() {
  const sql = getSql()
  await sql`UPDATE campaigns SET status = 'ended'
            WHERE status <> 'ended' AND created_at + make_interval(days => days) < now()`
  const due = await sql`SELECT id FROM offers WHERE status = 'active' AND ends_at < now()`
  for (const o of due) await closeOffer(o.id as string)
}

export interface PromoState {
  plans: Record<string, PlanId>
  campaigns: CampaignRow[]
  offers: OfferRow[]
  purchases: PurchaseRow[]
}

/** Everything the promotion screens need. `storeId` null = the whole site (super admin). */
export async function getPromoState(storeId: string | null): Promise<PromoState> {
  const sql = getSql()
  await expire()
  const all = storeId === null
  const [plans, campaigns, offers, purchases] = await Promise.all([
    sql`SELECT sp.store_id, sp.plan FROM store_plans sp`,
    sql`SELECT c.*, s.name AS store_name FROM campaigns c JOIN stores s ON s.id = c.store_id
        WHERE ${all} OR c.store_id = ${storeId} ORDER BY c.created_at DESC`,
    sql`SELECT o.*, s.name AS store_name, p.name AS product_name FROM offers o
        JOIN stores s ON s.id = o.store_id JOIN products p ON p.id = o.product_id
        WHERE ${all} OR o.store_id = ${storeId} ORDER BY o.created_at DESC LIMIT 100`,
    sql`SELECT pp.*, s.name AS store_name FROM plan_purchases pp JOIN stores s ON s.id = pp.store_id
        WHERE ${all} OR pp.store_id = ${storeId} ORDER BY pp.created_at DESC LIMIT 100`,
  ])
  const names = await sql`SELECT id, name FROM stores`
  const nameOf = new Map(names.map((s: any) => [s.id, s.name]))
  const planMap: Record<string, PlanId> = {}
  for (const p of plans as any[]) planMap[nameOf.get(p.store_id) as string] = p.plan
  return {
    plans: planMap,
    campaigns: (campaigns as any[]).map(toCampaign),
    offers: (offers as any[]).map(toOffer),
    purchases: (purchases as any[]).map((r) => ({
      id: Number(r.id), storeId: r.store_id, store: r.store_name, plan: r.plan, price: n(r.price),
      at: new Date(r.created_at).toISOString(),
    })),
  }
}

async function planOfStore(storeId: string): Promise<PlanId> {
  const sql = getSql()
  const r = await sql`SELECT plan FROM store_plans WHERE store_id = ${storeId}`
  return (r[0]?.plan as PlanId) ?? "basic"
}

export async function setPlan(session: AdminSession, storeId: string, plan: PlanId) {
  const sql = getSql()
  await sql`INSERT INTO store_plans (store_id, plan, updated_by) VALUES (${storeId}, ${plan}, ${session.userId})
            ON CONFLICT (store_id) DO UPDATE SET plan = EXCLUDED.plan, updated_at = now(), updated_by = EXCLUDED.updated_by`
  await sql`INSERT INTO plan_purchases (store_id, plan, price, user_id) VALUES (${storeId}, ${plan}, ${planPrice(plan)}, ${session.userId})`
  await logActivity(session, "plan.change", "store", storeId, { plan })
}

export interface NewCampaign {
  storeId: string
  placement: PlacementId
  productId: string | null
  productQuery: string
  offerText: string
  budget: number
  days: number
}

export async function createCampaign(session: AdminSession, c: NewCampaign): Promise<{ ok: true; id: string } | { ok: false; reason: string }> {
  const placement = PLACEMENTS.find((p) => p.id === c.placement)
  if (!placement) return { ok: false, reason: "unknown placement" }
  if (!planAtLeast(await planOfStore(c.storeId), placement.minPlan)) return { ok: false, reason: `plan_required:${placement.minPlan}` }
  const sql = getSql()
  const id = `c-${randomUUID().slice(0, 8)}`
  await sql`INSERT INTO campaigns (id, store_id, placement, product_id, product_query, offer_text, budget, days, created_by)
            VALUES (${id}, ${c.storeId}, ${c.placement}, ${c.productId}, ${c.productQuery}, ${c.offerText}, ${c.budget}, ${c.days}, ${session.userId})`
  await logActivity(session, "campaign.create", "campaign", id, { store: c.storeId, placement: c.placement, budget: c.budget })
  return { ok: true, id }
}

export async function getCampaignStore(id: string): Promise<string | null> {
  const r = await getSql()`SELECT store_id FROM campaigns WHERE id = ${id}`
  return (r[0]?.store_id as string) ?? null
}

export async function setCampaignStatus(session: AdminSession, id: string, status: CampaignStatus) {
  const sql = getSql()
  // A campaign whose budget is used up cannot be resumed.
  await sql`UPDATE campaigns SET status = ${status}
            WHERE id = ${id} AND (${status} <> 'active' OR spent < budget)`
  await logActivity(session, "campaign.status", "campaign", id, { status })
}

/** Public tracking: counted and charged by the server, capped at the campaign budget. */
export async function track(id: string, event: "impression" | "click" | "cart") {
  const sql = getSql()
  if (event === "impression") {
    await sql`UPDATE campaigns SET impressions = impressions + 1 WHERE id = ${id} AND status = 'active'`
  } else if (event === "cart") {
    await sql`UPDATE campaigns SET cart_adds = cart_adds + 1 WHERE id = ${id} AND status = 'active'`
  } else {
    const r = await sql`SELECT placement FROM campaigns WHERE id = ${id} AND status = 'active' AND spent < budget`
    if (!r[0]) return
    const cpc = cpcOf(r[0].placement as PlacementId)
    await sql`UPDATE campaigns SET clicks = clicks + 1, spent = LEAST(budget, spent + ${cpc}),
                status = CASE WHEN spent + ${cpc} >= budget THEN 'ended' ELSE status END
              WHERE id = ${id} AND status = 'active' AND spent < budget`
  }
}

/** Generates test traffic for a store's active campaigns so spend, budget and statistics can be tried out. */
export async function simulate(session: AdminSession, storeId: string, visitors: number) {
  const sql = getSql()
  const list = await sql`SELECT id, placement FROM campaigns WHERE store_id = ${storeId} AND status = 'active' AND spent < budget`
  let impressions = 0, clicks = 0, carts = 0
  for (const c of list as any[]) {
    const pl = PLACEMENTS.find((p) => p.id === c.placement)!
    for (let i = 0; i < visitors; i++) {
      await track(c.id, "impression"); impressions++
      if (Math.random() < pl.ctr * 4) {
        await track(c.id, "click"); clicks++
        if (Math.random() < pl.cartRate * 2) { await track(c.id, "cart"); carts++ }
      }
    }
  }
  await logActivity(session, "campaign.simulate", "store", storeId, { visitors, impressions, clicks, carts })
  return { campaigns: list.length, impressions, clicks, carts }
}

/** What shoppers see: running campaigns and offers (no budgets or private data). */
export async function getPublicPromo() {
  const sql = getSql()
  await expire()
  const [campaigns, offers] = await Promise.all([
    sql`SELECT c.id, c.placement, c.product_id, c.product_query, c.offer_text, s.name AS store_name
        FROM campaigns c JOIN stores s ON s.id = c.store_id
        WHERE c.status = 'active' AND c.spent < c.budget ORDER BY (c.budget - c.spent) DESC`,
    sql`SELECT o.product_id, o.percent, o.ends_at, s.name AS store_name FROM offers o
        JOIN stores s ON s.id = o.store_id WHERE o.status = 'active'`,
  ])
  return {
    campaigns: (campaigns as any[]).map((c) => ({
      id: c.id, placement: c.placement as PlacementId, productId: c.product_id as string | null,
      productQuery: c.product_query as string, offerText: c.offer_text as string, store: c.store_name as string,
    })),
    offers: (offers as any[]).map((o) => ({
      productId: o.product_id as string, percent: n(o.percent), endsAt: new Date(o.ends_at).toISOString(), store: o.store_name as string,
    })),
  }
}

export async function createOffer(
  session: AdminSession,
  input: { storeId: string; productId: string; percent: number; days: number },
): Promise<{ ok: true; id: string } | { ok: false; reason: string }> {
  const sql = getSql()
  const cur = await sql`SELECT price, original_price FROM prices WHERE product_id = ${input.productId} AND store_id = ${input.storeId}`
  const price = cur[0]?.price === null || cur[0]?.price === undefined ? null : n(cur[0].price)
  if (price === null) return { ok: false, reason: "no_price" }
  const dup = await sql`SELECT 1 FROM offers WHERE product_id = ${input.productId} AND store_id = ${input.storeId} AND status = 'active'`
  if (dup[0]) return { ok: false, reason: "already_active" }
  const newPrice = Math.max(0.01, Math.round(price * (1 - input.percent / 100) * 100) / 100)
  const id = `o-${randomUUID().slice(0, 8)}`
  await sql`INSERT INTO offers (id, store_id, product_id, percent, old_price, old_original, new_price, ends_at, created_by)
            VALUES (${id}, ${input.storeId}, ${input.productId}, ${input.percent}, ${price}, ${cur[0].original_price},
                    ${newPrice}, now() + make_interval(days => ${input.days}), ${session.userId})`
  await sql`UPDATE prices SET price = ${newPrice}, original_price = ${price}, source = 'partner', updated_at = now(), updated_by = ${session.userId}
            WHERE product_id = ${input.productId} AND store_id = ${input.storeId}`
  await logActivity(session, "offer.start", "offer", id, { store: input.storeId, product: input.productId, percent: input.percent, from: price, to: newPrice })
  return { ok: true, id }
}

export async function getOfferStore(id: string): Promise<string | null> {
  const r = await getSql()`SELECT store_id FROM offers WHERE id = ${id}`
  return (r[0]?.store_id as string) ?? null
}

export async function endOffer(session: AdminSession, id: string) {
  const o = await closeOffer(id)
  if (o) await logActivity(session, "offer.end", "offer", id, { restored: n(o.old_price) })
}
