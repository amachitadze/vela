// Seeds demo posts and weekly magazines for each store (clearly marked is_demo). Safe to run repeatedly.
// Usage: node scripts/seed-store-content.mjs
import { neon } from "@neondatabase/serverless"
import { loadEnv } from "./db-env.mjs"

loadEnv()
const sql = neon(process.env.DATABASE_URL)
const stores = await sql`SELECT id, name FROM stores`
const day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10)

for (const s of stores) {
  const posts = [
    [`demo-post-${s.id}-1`, `${s.name}: this week in store`, `Fresh arrivals and weekly offers at ${s.name}. Prices on Vela are updated by the store, so what you see is what you pay.`],
    [`demo-post-${s.id}-2`, "Shopping tip: plan with a list", "Build your list on Vela, compare the total across stores and pick the cheapest basket before you leave home."],
  ]
  for (const [id, title, body] of posts) {
    await sql`INSERT INTO store_posts (id, store_id, title, body, is_demo) VALUES (${id}, ${s.id}, ${title}, ${body}, true) ON CONFLICT (id) DO NOTHING`
  }
  const priced = await sql`SELECT product_id FROM prices WHERE store_id = ${s.id} AND price IS NOT NULL LIMIT 6`
  const ids = JSON.stringify(priced.map((r) => r.product_id))
  await sql`INSERT INTO store_magazines (id, store_id, title, valid_from, valid_to, product_ids, is_demo)
            VALUES (${`demo-mag-${s.id}-1`}, ${s.id}, ${`${s.name} weekly leaflet`}, ${day(-2)}, ${day(5)}, ${ids}::jsonb, true)
            ON CONFLICT (id) DO NOTHING`
  await sql`INSERT INTO store_magazines (id, store_id, title, valid_from, valid_to, product_ids, is_demo)
            VALUES (${`demo-mag-${s.id}-2`}, ${s.id}, ${`${s.name} next week (preview)`}, ${day(5)}, ${day(12)}, ${ids}::jsonb, true)
            ON CONFLICT (id) DO NOTHING`
}
const c = await sql`SELECT (SELECT count(*) FROM store_posts) AS posts, (SELECT count(*) FROM store_magazines) AS magazines`
console.log("store content ready:", c[0])
