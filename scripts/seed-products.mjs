// Loads data/real-products.json into the database: products (shared catalog) and the
// real Open Prices values we have for our 5 chains. Existing partner/admin prices are
// never overwritten. Safe to run repeatedly.
// Usage: node scripts/seed-products.mjs
import { readFileSync } from "node:fs"
import { neon } from "@neondatabase/serverless"
import { loadEnv } from "./db-env.mjs"

loadEnv()
if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL missing in .env.local")
  process.exit(1)
}
const sql = neon(process.env.DATABASE_URL)
const { products } = JSON.parse(readFileSync("data/real-products.json", "utf8"))
const stores = new Set((await sql`SELECT id FROM stores`).map((s) => s.id))

let p = 0
let pr = 0
for (const item of products) {
  const id = "off-" + item.barcode
  await sql`
    INSERT INTO products (id, barcode, name, brand, category, size, image_url, description, ingredients,
                          allergens, nutriscore, nutrition, source)
    VALUES (${id}, ${item.barcode}, ${item.name}, ${item.brand}, ${item.category}, ${item.size}, ${item.imageUrl},
            ${item.description}, ${item.ingredients}, ${item.allergens}, ${item.nutriscore},
            ${JSON.stringify(item.nutrition)}, 'openfoodfacts')
    ON CONFLICT (id) DO UPDATE SET
      name = EXCLUDED.name, brand = EXCLUDED.brand, category = EXCLUDED.category, size = EXCLUDED.size,
      image_url = EXCLUDED.image_url, description = EXCLUDED.description, ingredients = EXCLUDED.ingredients,
      allergens = EXCLUDED.allergens, nutriscore = EXCLUDED.nutriscore, nutrition = EXCLUDED.nutrition`
  p++
  for (const [storeId, real] of Object.entries(item.realPrices || {})) {
    if (!stores.has(storeId)) continue
    const res = await sql`
      INSERT INTO prices (product_id, store_id, price, in_stock, source, updated_at)
      VALUES (${id}, ${storeId}, ${real.price}, true, 'open_prices', ${real.date ? real.date : new Date().toISOString()})
      ON CONFLICT (product_id, store_id) DO NOTHING
      RETURNING product_id`
    pr += res.length
  }
}
const totals = await sql`SELECT (SELECT count(*) FROM products) AS products, (SELECT count(*) FROM prices) AS prices`
console.log(`seeded ${p} products, ${pr} new real prices`, totals[0])
