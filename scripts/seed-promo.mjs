// Seeds starting plans and four clearly marked demo campaigns for the promotion features.
// Safe to run repeatedly. Usage: node scripts/seed-promo.mjs
import { neon } from "@neondatabase/serverless"
import { loadEnv } from "./db-env.mjs"

loadEnv()
const sql = neon(process.env.DATABASE_URL)

const PLANS = { mercadona: "premium", carrefour: "premium", lidl: "growth", dia: "growth", alcampo: "basic" }
for (const [store, plan] of Object.entries(PLANS)) {
  await sql`INSERT INTO store_plans (store_id, plan) VALUES (${store}, ${plan}) ON CONFLICT (store_id) DO NOTHING`
}

const CAMPAIGNS = [
  ["demo-1", "mercadona", "search_top", "queso manchego", "Free pickup in 2 hours", 300, 118.4, 30, 18420, 592, 141],
  ["demo-2", "lidl", "recipe_slot", "leche semidesnatada", "Weekly deal: stock up and save", 200, 74.55, 30, 3870, 213, 68],
  ["demo-3", "carrefour", "search_top", "leche semidesnatada", "Delivery from €2.50", 250, 96.2, 30, 14110, 481, 109],
  ["demo-4", "dia", "recipe_slot", "queso manchego", "Fresh daily", 120, 41.3, 14, 2100, 118, 39],
]
for (const [id, store, placement, query, offer, budget, spent, days, imp, clicks, cart] of CAMPAIGNS) {
  await sql`INSERT INTO campaigns (id, store_id, placement, product_query, offer_text, budget, spent, days, impressions, clicks, cart_adds, is_demo)
            VALUES (${id}, ${store}, ${placement}, ${query}, ${offer}, ${budget}, ${spent}, ${days}, ${imp}, ${clicks}, ${cart}, true)
            ON CONFLICT (id) DO NOTHING`
}
const c = await sql`SELECT (SELECT count(*) FROM store_plans) AS plans, (SELECT count(*) FROM campaigns) AS campaigns`
console.log("promo tables ready:", c[0])
