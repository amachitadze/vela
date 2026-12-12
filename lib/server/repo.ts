import "server-only"
import { randomBytes, randomUUID } from "node:crypto"
import { getSql } from "@/lib/server/db"
import type { AdminSession } from "@/lib/server/auth"

export interface StoreRow {
  id: string
  name: string
  color: string
}

export interface PriceEntry {
  storeId: string
  store: string
  price: number | null
  originalPrice: number | null
  inStock: boolean
  source: string
  updatedAt: string
}

export interface DbProduct {
  id: string
  barcode: string | null
  name: string
  brand: string | null
  category: string
  size: string | null
  imageUrl: string | null
  description: string | null
  ingredients: string | null
  allergens: string | null
  nutriscore: string | null
  nutrition: Record<string, number> | null
  source: string
  prices: PriceEntry[]
}

const num = (v: unknown) => (v === null || v === undefined ? null : Number(v))

export async function listStores(): Promise<StoreRow[]> {
  const sql = getSql()
  return (await sql`SELECT id, name, color FROM stores ORDER BY name`) as StoreRow[]
}

/** Full catalog with every store's price row (including empty ones). */
export async function listProducts(): Promise<DbProduct[]> {
  const sql = getSql()
  const rows = await sql`
    SELECT p.*, COALESCE(
      json_agg(json_build_object(
        'storeId', s.id, 'store', s.name, 'price', pr.price, 'originalPrice', pr.original_price,
        'inStock', COALESCE(pr.in_stock, true), 'source', COALESCE(pr.source, ''), 'updatedAt', pr.updated_at
      ) ORDER BY s.name) FILTER (WHERE s.id IS NOT NULL), '[]') AS prices
    FROM products p
    CROSS JOIN stores s
    LEFT JOIN prices pr ON pr.product_id = p.id AND pr.store_id = s.id
    GROUP BY p.id
    ORDER BY p.category, p.name`
  return rows.map((r: any) => ({
    id: r.id,
    barcode: r.barcode,
    name: r.name,
    brand: r.brand,
    category: r.category,
    size: r.size,
    imageUrl: r.image_url,
    description: r.description,
    ingredients: r.ingredients,
    allergens: r.allergens,
    nutriscore: r.nutriscore,
    nutrition: r.nutrition,
    source: r.source,
    prices: (r.prices as any[]).map((p) => ({
      ...p,
      price: num(p.price),
      originalPrice: num(p.originalPrice),
    })),
  }))
}

export async function logActivity(
  session: Pick<AdminSession, "userId" | "email"> | null,
  action: string,
  entity: string | null,
  entityId: string | null,
  details: Record<string, unknown> | null,
) {
  const sql = getSql()
  await sql`
    INSERT INTO activity_log (user_id, user_email, action, entity, entity_id, details)
    VALUES (${session?.userId ?? null}, ${session?.email ?? null}, ${action}, ${entity}, ${entityId},
            ${details ? JSON.stringify(details) : null})`
}

export interface PriceInput {
  productId: string
  storeId: string
  price: number | null
  originalPrice: number | null
  inStock: boolean
}

export async function upsertPrice(session: AdminSession, input: PriceInput) {
  const sql = getSql()
  const source = session.role === "super_admin" ? "admin" : "partner"
  const before = await sql`SELECT price, original_price, in_stock FROM prices
                           WHERE product_id = ${input.productId} AND store_id = ${input.storeId}`
  await sql`
    INSERT INTO prices (product_id, store_id, price, original_price, in_stock, source, updated_at, updated_by)
    VALUES (${input.productId}, ${input.storeId}, ${input.price}, ${input.originalPrice}, ${input.inStock},
            ${source}, now(), ${session.userId})
    ON CONFLICT (product_id, store_id) DO UPDATE SET
      price = EXCLUDED.price, original_price = EXCLUDED.original_price, in_stock = EXCLUDED.in_stock,
      source = EXCLUDED.source, updated_at = now(), updated_by = EXCLUDED.updated_by`
  await logActivity(session, "price.update", "product", input.productId, {
    store: input.storeId,
    before: before[0] ?? null,
    after: { price: input.price, original_price: input.originalPrice, in_stock: input.inStock },
  })
}

export interface ProductInput {
  name: string
  category: string
  brand?: string | null
  size?: string | null
  barcode?: string | null
  imageUrl?: string | null
  description?: string | null
}

export async function createProduct(session: AdminSession, input: ProductInput): Promise<string> {
  const sql = getSql()
  const id = randomUUID()
  await sql`
    INSERT INTO products (id, barcode, name, brand, category, size, image_url, description, source, created_by)
    VALUES (${id}, ${input.barcode || null}, ${input.name}, ${input.brand || null}, ${input.category},
            ${input.size || null}, ${input.imageUrl || null}, ${input.description || null}, 'manual', ${session.userId})`
  await logActivity(session, "product.create", "product", id, { name: input.name, category: input.category })
  return id
}

export async function listActivity(limit = 200) {
  const sql = getSql()
  return sql`SELECT a.id, a.user_email, a.action, a.entity, a.entity_id, a.details, a.created_at,
                    p.name AS product_name
             FROM activity_log a
             LEFT JOIN products p ON a.entity = 'product' AND p.id = a.entity_id
             ORDER BY a.created_at DESC LIMIT ${limit}`
}

export async function listAdminUsers() {
  const sql = getSql()
  return sql`SELECT u.id, u.email, u.name, u.role, u.store_id, s.name AS store_name, u.last_login_at, u.created_at
             FROM users u LEFT JOIN stores s ON s.id = u.store_id ORDER BY u.role DESC, u.name`
}

export async function findUserByEmail(email: string) {
  const sql = getSql()
  const rows = await sql`SELECT * FROM users WHERE lower(email) = lower(${email}) LIMIT 1`
  return rows[0] as UserRow | undefined
}

export interface UserRow {
  id: string
  email: string
  name: string
  password_hash: string
  role: "super_admin" | "partner" | "shopper"
  store_id: string | null
  plan: "free" | "plus" | "pro"
  demo_roles: string[]
  phone: string | null
  address: string | null
  is_demo: boolean
}

/** Profile sent to the browser (never includes the password hash). */
export function toProfile(u: UserRow) {
  return {
    userId: u.id,
    email: u.email,
    name: u.name,
    role: u.role,
    storeId: u.store_id,
    plan: u.plan,
    demoRoles: u.demo_roles ?? [],
    phone: u.phone,
    address: u.address,
    isDemo: u.is_demo,
  }
}
export type Profile = ReturnType<typeof toProfile>

export async function findUserById(id: string) {
  const sql = getSql()
  const rows = await sql`SELECT * FROM users WHERE id = ${id} LIMIT 1`
  return rows[0] as UserRow | undefined
}

export async function createShopper(input: { email: string; name: string; passwordHash: string; phone?: string | null; address?: string | null }) {
  const sql = getSql()
  const id = randomUUID()
  await sql`INSERT INTO users (id, email, name, password_hash, role, phone, address)
            VALUES (${id}, ${input.email.toLowerCase()}, ${input.name}, ${input.passwordHash}, 'shopper', ${input.phone ?? null}, ${input.address ?? null})`
  return (await findUserById(id))!
}

export async function updateProfile(id: string, p: { name: string; phone: string | null; address: string | null }) {
  const sql = getSql()
  await sql`UPDATE users SET name = ${p.name}, phone = ${p.phone}, address = ${p.address} WHERE id = ${id}`
  return (await findUserById(id))!
}

// ---- per-user app data (lists, favourites, …) ----

export const USER_STATE_KEYS = [
  "shoppingList", "savedLists", "orders", "favorites", "savedRecipes", "searchHistory", "deliveryDetails", "loyaltyCards",
] as const
export type UserStateKey = (typeof USER_STATE_KEYS)[number]

export async function getUserState(userId: string) {
  const sql = getSql()
  const rows = await sql`SELECT key, value, updated_at FROM user_state WHERE user_id = ${userId}`
  return Object.fromEntries(rows.map((r: any) => [r.key, r.value])) as Partial<Record<UserStateKey, unknown>>
}

export async function setUserState(userId: string, values: Partial<Record<UserStateKey, unknown>>) {
  const sql = getSql()
  for (const [key, value] of Object.entries(values)) {
    await sql`INSERT INTO user_state (user_id, key, value, updated_at) VALUES (${userId}, ${key}, ${JSON.stringify(value)}, now())
              ON CONFLICT (user_id, key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`
  }
}

export async function touchLogin(userId: string) {
  const sql = getSql()
  await sql`UPDATE users SET last_login_at = now() WHERE id = ${userId}`
}

export interface PricePoint {
  store: string
  price: number | null
  inStock: boolean
  at: string
}

/** Public price history for one product: every recorded change plus current prices. */
export async function getPriceHistory(productId: string): Promise<PricePoint[]> {
  const sql = getSql()
  const changes = await sql`
    SELECT s.name AS store, (a.details->'after'->>'price')::numeric AS price,
           COALESCE((a.details->'after'->>'in_stock')::boolean, true) AS in_stock, a.created_at AS at
    FROM activity_log a JOIN stores s ON s.id = a.details->>'store'
    WHERE a.action = 'price.update' AND a.entity_id = ${productId}
    ORDER BY a.created_at`
  const current = await sql`
    SELECT s.name AS store, p.price, p.in_stock, p.updated_at AS at
    FROM prices p JOIN stores s ON s.id = p.store_id
    WHERE p.product_id = ${productId} AND p.price IS NOT NULL`
  const points = [...changes, ...current].map((r: any) => ({
    store: r.store as string,
    price: r.price === null ? null : Number(r.price),
    inStock: Boolean(r.in_stock),
    at: new Date(r.at).toISOString(),
  }))
  // Drop exact duplicates (a change and the current row describing the same moment)
  const seen = new Set<string>()
  return points
    .filter((p) => {
      const k = `${p.store}|${p.price}|${p.at.slice(0, 16)}`
      if (seen.has(k)) return false
      seen.add(k)
      return true
    })
    .sort((a, b) => a.at.localeCompare(b.at))
}

// ---- shared shopping lists ----

export interface SharedListItem {
  id: string
  productId: string
  name: string
  image: string
  quantity: number
  selectedStore: string
  prices: { store: string; price: number; originalPrice?: number }[]
  purchased?: boolean
}

export interface SharedList {
  token: string
  ownerId: string
  ownerName: string
  name: string
  items: SharedListItem[]
  editable: boolean
  expiresAt: string
  updatedAt: string
  updatedBy: string | null
}

const SHARE_DAYS = 30

function toSharedList(r: any): SharedList {
  return {
    token: r.token,
    ownerId: r.owner_id,
    ownerName: r.owner_name,
    name: r.name,
    items: r.items,
    editable: r.editable,
    expiresAt: new Date(r.expires_at).toISOString(),
    updatedAt: new Date(r.updated_at).toISOString(),
    updatedBy: r.updated_by,
  }
}

export async function createSharedList(input: { ownerId: string; ownerName: string; name: string; items: SharedListItem[]; editable: boolean }) {
  const sql = getSql()
  const token = randomBytes(16).toString("base64url")
  await sql`INSERT INTO shared_lists (token, owner_id, owner_name, name, items, editable, expires_at, updated_by)
            VALUES (${token}, ${input.ownerId}, ${input.ownerName}, ${input.name}, ${JSON.stringify(input.items)}, ${input.editable},
                    now() + ${SHARE_DAYS + " days"}::interval, ${input.ownerName})`
  return token
}

/** Returns null when the link does not exist or has expired. */
export async function getSharedList(token: string): Promise<SharedList | null> {
  const sql = getSql()
  const rows = await sql`SELECT * FROM shared_lists WHERE token = ${token} AND expires_at > now()`
  return rows[0] ? toSharedList(rows[0]) : null
}

export async function updateSharedListItems(token: string, items: SharedListItem[], by: string) {
  const sql = getSql()
  const rows = await sql`UPDATE shared_lists SET items = ${JSON.stringify(items)}, updated_at = now(), updated_by = ${by}
                         WHERE token = ${token} AND expires_at > now() RETURNING *`
  return rows[0] ? toSharedList(rows[0]) : null
}

export async function deleteSharedList(token: string, ownerId: string) {
  const sql = getSql()
  const rows = await sql`DELETE FROM shared_lists WHERE token = ${token} AND owner_id = ${ownerId} RETURNING token`
  return rows.length > 0
}
