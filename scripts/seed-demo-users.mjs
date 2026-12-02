// Moves the public demo users (lib/auth-store.ts) into the database as *shoppers* and
// gives each one realistic personal data built from the real catalog. Demo users never
// get server edit rights (their passwords are public on /test-users).
// Safe to run repeatedly: users are upserted, their demo data is only written if empty.
// Usage: node scripts/seed-demo-users.mjs
import { randomBytes, randomUUID, scryptSync } from "node:crypto"
import { readFileSync } from "node:fs"
import { neon } from "@neondatabase/serverless"
import { loadEnv } from "./db-env.mjs"

loadEnv()
const sql = neon(process.env.DATABASE_URL)
const hash = (pw) => {
  const salt = randomBytes(16)
  return `${salt.toString("hex")}:${scryptSync(pw, salt, 64).toString("hex")}`
}

// --- read the demo users from the client file (single source of truth) ---
const src = readFileSync("lib/auth-store.ts", "utf8")
const blocks = src.match(/\{\s*(?:id: "[^"]+",\s*)?name: "[^"]+",\s*email: "[^"]+",\s*password: "[^"]+",[\s\S]*?roles: \[[^\]]*\],?[^\n]*\s*\}/g) ?? []
const demo = blocks.map((b) => ({
  name: b.match(/name: "([^"]+)"/)[1],
  email: b.match(/email: "([^"]+)"/)[1].toLowerCase(),
  password: b.match(/password: "([^"]+)"/)[1],
  phone: b.match(/phone: "([^"]+)"/)?.[1] ?? null,
  address: b.match(/address: "([^"]+)"/)?.[1] ?? null,
  roles: [...b.match(/roles: \[([^\]]*)\]/)[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]),
}))
if (demo.length === 0) throw new Error("No demo users found in lib/auth-store.ts")

const planOf = (roles) => (roles.includes("pro") ? "pro" : roles.includes("plus") ? "plus" : "free")
const demoRolesOf = (roles) =>
  roles.filter((r) => ["blogger", "partner", "marketplace_manager"].includes(r)).map((r) => (r === "partner" ? "partner_demo" : r))

// --- real products with prices for demo lists ---
const priced = await sql`
  SELECT p.id, p.name, p.image_url, json_agg(json_build_object('store', s.name, 'price', pr.price::float) ORDER BY pr.price) AS prices
  FROM products p JOIN prices pr ON pr.product_id = p.id AND pr.price IS NOT NULL JOIN stores s ON s.id = pr.store_id
  GROUP BY p.id HAVING count(*) >= 2 ORDER BY p.name`
const item = (p, qty) => ({
  id: `${p.id}-seed`,
  productId: p.id,
  name: p.name,
  image: p.image_url || "/placeholder.svg",
  quantity: qty,
  selectedStore: p.prices[0].store,
  prices: p.prices,
})
const product = (p) => ({ id: p.id, name: p.name, image: p.image_url || "/placeholder.svg", category: "", prices: p.prices })

let created = 0
for (const [i, u] of demo.entries()) {
  const existing = await sql`SELECT id, role FROM users WHERE lower(email) = ${u.email}`
  if (existing[0] && existing[0].role !== "shopper") {
    console.log(`skip ${u.email}: already a ${existing[0].role} account`)
    continue
  }
  const id = existing[0]?.id ?? randomUUID()
  await sql`
    INSERT INTO users (id, email, name, password_hash, role, plan, demo_roles, phone, address, is_demo)
    VALUES (${id}, ${u.email}, ${u.name}, ${hash(u.password)}, 'shopper', ${planOf(u.roles)}, ${demoRolesOf(u.roles)},
            ${u.phone}, ${u.address}, true)
    ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name, password_hash = EXCLUDED.password_hash, plan = EXCLUDED.plan,
      demo_roles = EXCLUDED.demo_roles, phone = EXCLUDED.phone, address = EXCLUDED.address, is_demo = true`
  if (!existing[0]) created++

  // demo personal data (only if the user has none yet)
  const has = await sql`SELECT count(*)::int n FROM user_state WHERE user_id = ${id}`
  if (has[0].n > 0 || priced.length < 3) continue
  const pick = (k) => priced[(i * 3 + k) % priced.length]
  const now = new Date()
  const days = (d) => new Date(now.getTime() - d * 86400000).toISOString()
  const state = {
    shoppingList: [item(pick(0), 1), item(pick(1), 2)],
    savedLists: [
      { id: `list-seed-${i}-1`, name: "Weekly basics", createdAt: days(6), items: [item(pick(0), 1), item(pick(2), 1), item(pick(3), 2)] },
      { id: `list-seed-${i}-2`, name: "Weekend breakfast", createdAt: days(2), items: [item(pick(4), 1), item(pick(5), 1)] },
    ],
    favorites: [product(pick(1)), product(pick(4))],
    searchHistory: ["leche", "pan de molde", "aceite de oliva"],
    loyaltyCards: [
      { id: "lc-1", storeId: "mercadona", cardNumber: "1234 5678 9012 3456", dateAdded: days(40) },
      { id: "lc-2", storeId: "lidl", cardNumber: "8765 4321 0987 6543", dateAdded: days(12) },
    ],
  }
  for (const [key, value] of Object.entries(state)) {
    await sql`INSERT INTO user_state (user_id, key, value) VALUES (${id}, ${key}, ${JSON.stringify(value)})
              ON CONFLICT (user_id, key) DO NOTHING`
  }
}
const rows = await sql`SELECT email, plan, demo_roles FROM users WHERE is_demo ORDER BY email`
console.log(`demo users: ${rows.length} (${created} new)`)
rows.forEach((r) => console.log(`  ${r.email} — ${r.plan}${r.demo_roles.length ? " · " + r.demo_roles.join(", ") : ""}`))
