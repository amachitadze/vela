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
  billing: "cpm" | "cpc"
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
    billing: r.billing === "cpm" ? "cpm" : "cpc",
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
  billing: "cpm" | "cpc"
}

export async function createCampaign(session: AdminSession, c: NewCampaign): Promise<{ ok: true; id: string } | { ok: false; reason: string }> {
  const placement = PLACEMENTS.find((p) => p.id === c.placement)
  if (!placement) return { ok: false, reason: "unknown placement" }
  if (!planAtLeast(await planOfStore(c.storeId), placement.minPlan)) return { ok: false, reason: `plan_required:${placement.minPlan}` }
  const sql = getSql()
  const id = `c-${randomUUID().slice(0, 8)}`
  await sql`INSERT INTO campaigns (id, store_id, placement, product_id, product_query, offer_text, budget, days, billing, created_by)
            VALUES (${id}, ${c.storeId}, ${c.placement}, ${c.productId}, ${c.productQuery}, ${c.offerText}, ${c.budget}, ${c.days}, ${c.billing}, ${session.userId})`
  await logActivity(session, "campaign.create", "campaign", id, { store: c.storeId, placement: c.placement, budget: c.budget, billing: c.billing })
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

/**
 * Public tracking: counted and charged by the server, capped at the campaign budget.
 * "cpm" campaigns pay for every view (price per 1,000 views); "cpc" campaigns pay only for clicks.
 */
export async function track(id: string, event: "impression" | "click" | "cart") {
  const sql = getSql()
  const r = await sql`SELECT placement, billing FROM campaigns WHERE id = ${id} AND status = 'active' AND spent < budget`
  if (!r[0]) return
  const pl = PLACEMENTS.find((p) => p.id === r[0].placement)!
  const cost = event === "impression" && r[0].billing === "cpm" ? pl.cpm / 1000 : event === "click" && r[0].billing === "cpc" ? pl.cpc : 0
  const col = event === "impression" ? "impressions" : event === "click" ? "clicks" : "cart_adds"
  const rows =
    col === "impressions"
      ? await sql`UPDATE campaigns SET impressions = impressions + 1, spent = LEAST(budget, spent + ${cost}),
                    status = CASE WHEN spent + ${cost} >= budget THEN 'ended' ELSE status END
                  WHERE id = ${id} AND status = 'active' AND spent < budget RETURNING id`
      : col === "clicks"
        ? await sql`UPDATE campaigns SET clicks = clicks + 1, spent = LEAST(budget, spent + ${cost}),
                      status = CASE WHEN spent + ${cost} >= budget THEN 'ended' ELSE status END
                    WHERE id = ${id} AND status = 'active' AND spent < budget RETURNING id`
        : await sql`UPDATE campaigns SET cart_adds = cart_adds + 1 WHERE id = ${id} AND status = 'active' RETURNING id`
  return rows.length > 0
}
/** Generates test traffic for a store's active campaigns so spend, budget and statistics can be tried out. */
export async function simulate(session: AdminSession, storeId: string, visitors: number) {
  const sql = getSql()
  const list = await sql`SELECT id, placement FROM campaigns WHERE store_id = ${storeId} AND status = 'active' AND spent < budget`
  let impressions = 0, clicks = 0, carts = 0
  for (const c of list as any[]) {
    const pl = PLACEMENTS.find((p) => p.id === c.placement)!
    for (let i = 0; i < visitors; i++) {
      if (!(await track(c.id, "impression"))) break
      impressions++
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
    sql`SELECT c.id, c.placement, c.billing, c.product_id, c.product_query, c.offer_text, s.name AS store_name
        FROM campaigns c JOIN stores s ON s.id = c.store_id
        WHERE c.status = 'active' AND c.spent < c.budget ORDER BY (c.budget - c.spent) DESC`,
    sql`SELECT o.product_id, o.percent, o.ends_at, s.name AS store_name FROM offers o
        JOIN stores s ON s.id = o.store_id WHERE o.status = 'active'`,
  ])
  return {
    campaigns: (campaigns as any[]).map((c) => ({
      id: c.id, placement: c.placement as PlacementId, billing: c.billing as string, productId: c.product_id as string | null,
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

/* ---------- Store page: posts, magazines, public view ---------- */

export interface PostRow { id: string; storeId: string; title: string; body: string; imageUrl: string | null; productId: string | null; demo: boolean; createdAt: string }
export interface MagazineRow {
  id: string; storeId: string; title: string; validFrom: string; validTo: string; coverUrl: string | null
  linkUrl: string | null; pages: string[]; productIds: string[]; demo: boolean
}

const day = (v: unknown) => new Date(v as string).toISOString().slice(0, 10)

export async function getStorePage(storeId: string) {
  const sql = getSql()
  await expire()
  const store = (await sql`SELECT id, name, color FROM stores WHERE id = ${storeId}`)[0]
  if (!store) return null
  const [profileRows, locs] = await Promise.all([
    sql`SELECT * FROM store_profiles WHERE store_id = ${storeId}`,
    sql`SELECT * FROM store_locations WHERE store_id = ${storeId} ORDER BY name`,
  ])
  const pr = profileRows[0] as any
  const [posts, mags, offers, campaigns] = await Promise.all([
    sql`SELECT * FROM store_posts WHERE store_id = ${storeId} ORDER BY created_at DESC LIMIT 50`,
    sql`SELECT * FROM store_magazines WHERE store_id = ${storeId} ORDER BY valid_to DESC LIMIT 20`,
    sql`SELECT o.*, s.name AS store_name, p.name AS product_name FROM offers o
        JOIN stores s ON s.id = o.store_id JOIN products p ON p.id = o.product_id
        WHERE o.store_id = ${storeId} AND o.status = 'active' ORDER BY o.created_at DESC`,
    sql`SELECT c.*, s.name AS store_name FROM campaigns c JOIN stores s ON s.id = c.store_id
        WHERE c.store_id = ${storeId} AND c.status = 'active' AND c.spent < c.budget ORDER BY c.created_at DESC`,
  ])
  return {
    store: store as { id: string; name: string; color: string },
    profile: {
      tagline: pr?.tagline ?? "", about: pr?.about ?? "", logoUrl: pr?.logo_url ?? null, coverUrl: pr?.cover_url ?? null,
      phone: pr?.phone ?? null, email: pr?.email ?? null, website: pr?.website ?? null, address: pr?.address ?? null,
      city: pr?.city ?? null, hours: (pr?.hours ?? {}) as Record<string, string | null>, social: (pr?.social ?? {}) as Record<string, string>,
      features: (pr?.features ?? []) as string[], demo: pr?.is_demo ?? false,
    },
    locations: (locs as any[]).map((l) => ({
      id: l.id as string, name: l.name as string, address: l.address as string, city: (l.city ?? null) as string | null,
      phone: (l.phone ?? null) as string | null, hoursText: (l.hours_text ?? null) as string | null,
      lat: l.lat === null ? null : Number(l.lat), lng: l.lng === null ? null : Number(l.lng), demo: l.is_demo as boolean,
    })),
    posts: (posts as any[]).map((r): PostRow => ({
      id: r.id, storeId: r.store_id, title: r.title, body: r.body, imageUrl: r.image_url, productId: r.product_id,
      demo: r.is_demo, createdAt: new Date(r.created_at).toISOString(),
    })),
    magazines: (mags as any[]).map((r): MagazineRow => ({
      id: r.id, storeId: r.store_id, title: r.title, validFrom: day(r.valid_from), validTo: day(r.valid_to),
      coverUrl: r.cover_url, linkUrl: r.link_url, pages: r.pages ?? [], productIds: r.product_ids ?? [], demo: r.is_demo,
    })),
    offers: (offers as any[]).map(toOffer),
    // Only what the shopper sees of a running ad: no budgets
    ads: (campaigns as any[]).map((c) => ({ id: c.id, productId: c.product_id as string | null, productQuery: c.product_query as string, offerText: c.offer_text as string })),
  }
}

export async function createPost(session: AdminSession, p: { storeId: string; title: string; body: string; imageUrl: string | null; productId: string | null }) {
  const id = `post-${randomUUID().slice(0, 8)}`
  await getSql()`INSERT INTO store_posts (id, store_id, title, body, image_url, product_id, created_by)
                 VALUES (${id}, ${p.storeId}, ${p.title}, ${p.body}, ${p.imageUrl}, ${p.productId}, ${session.userId})`
  await logActivity(session, "post.create", "post", id, { store: p.storeId })
  return id
}

export async function createMagazine(
  session: AdminSession,
  m: { storeId: string; title: string; validFrom: string; validTo: string; coverUrl: string | null; linkUrl: string | null; pages: string[]; productIds: string[] },
) {
  const id = `mag-${randomUUID().slice(0, 8)}`
  await getSql()`INSERT INTO store_magazines (id, store_id, title, valid_from, valid_to, cover_url, link_url, pages, product_ids, created_by)
                 VALUES (${id}, ${m.storeId}, ${m.title}, ${m.validFrom}, ${m.validTo}, ${m.coverUrl}, ${m.linkUrl},
                         ${JSON.stringify(m.pages)}::jsonb, ${JSON.stringify(m.productIds)}::jsonb, ${session.userId})`
  await logActivity(session, "magazine.create", "magazine", id, { store: m.storeId })
  return id
}

/** Store that owns a post or magazine, for permission checks. */
export async function getContentStore(kind: "post" | "magazine" | "location", id: string): Promise<string | null> {
  const sql = getSql()
  const r =
    kind === "post" ? await sql`SELECT store_id FROM store_posts WHERE id = ${id}`
    : kind === "magazine" ? await sql`SELECT store_id FROM store_magazines WHERE id = ${id}`
    : await sql`SELECT store_id FROM store_locations WHERE id = ${id}`
  return (r[0]?.store_id as string) ?? null
}

export async function deleteContent(session: AdminSession, kind: "post" | "magazine" | "location", id: string) {
  const sql = getSql()
  if (kind === "post") await sql`DELETE FROM store_posts WHERE id = ${id}`
  else if (kind === "magazine") await sql`DELETE FROM store_magazines WHERE id = ${id}`
  else await sql`DELETE FROM store_locations WHERE id = ${id}`
  await logActivity(session, `${kind}.delete`, kind, id, null)
}
export interface ProfileInput {
  storeId: string
  tagline: string
  about: string
  logoUrl: string | null
  coverUrl: string | null
  phone: string | null
  email: string | null
  website: string | null
  address: string | null
  city: string | null
  hours: Record<string, string | null>
  social: Record<string, string>
  features: string[]
}

export async function saveProfile(session: AdminSession, p: ProfileInput) {
  await getSql()`
    INSERT INTO store_profiles (store_id, tagline, about, logo_url, cover_url, phone, email, website, address, city, hours, social, features, is_demo, updated_by)
    VALUES (${p.storeId}, ${p.tagline}, ${p.about}, ${p.logoUrl}, ${p.coverUrl}, ${p.phone}, ${p.email}, ${p.website}, ${p.address}, ${p.city},
            ${JSON.stringify(p.hours)}::jsonb, ${JSON.stringify(p.social)}::jsonb, ${JSON.stringify(p.features)}::jsonb, false, ${session.userId})
    ON CONFLICT (store_id) DO UPDATE SET
      tagline = EXCLUDED.tagline, about = EXCLUDED.about, logo_url = EXCLUDED.logo_url, cover_url = EXCLUDED.cover_url,
      phone = EXCLUDED.phone, email = EXCLUDED.email, website = EXCLUDED.website, address = EXCLUDED.address, city = EXCLUDED.city,
      hours = EXCLUDED.hours, social = EXCLUDED.social, features = EXCLUDED.features, is_demo = false,
      updated_at = now(), updated_by = EXCLUDED.updated_by`
  await logActivity(session, "profile.save", "store", p.storeId, null)
}

export async function createLocation(
  session: AdminSession,
  l: { storeId: string; name: string; address: string; city: string | null; phone: string | null; hoursText: string | null; lat: number | null; lng: number | null },
) {
  const id = `loc-${randomUUID().slice(0, 8)}`
  await getSql()`INSERT INTO store_locations (id, store_id, name, address, city, phone, hours_text, lat, lng)
                 VALUES (${id}, ${l.storeId}, ${l.name}, ${l.address}, ${l.city}, ${l.phone}, ${l.hoursText}, ${l.lat}, ${l.lng})`
  await logActivity(session, "location.create", "location", id, { store: l.storeId })
  return id
}