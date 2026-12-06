// Seeds sample store profiles and branches (marked is_demo). Sample details, not real branch data.
// Usage: node scripts/seed-store-profiles.mjs
import { neon } from "@neondatabase/serverless"
import { loadEnv } from "./db-env.mjs"

loadEnv()
const sql = neon(process.env.DATABASE_URL)

const week = (h, sat = h, sun = null) => ({ mon: h, tue: h, wed: h, thu: h, fri: h, sat, sun })
const SITES = {
  mercadona: ["https://www.mercadona.es", "Quality food at a fair price, every day.", week("09:00-21:30", "09:00-21:30")],
  lidl: ["https://www.lidl.es", "Weekly offers and fresh bakery.", week("08:30-21:30", "08:30-21:30")],
  carrefour: ["https://www.carrefour.es", "Everything under one roof, with home delivery.", week("09:00-22:00", "09:00-22:00", "10:00-21:00")],
  dia: ["https://www.dia.es", "Your neighbourhood supermarket.", week("09:00-21:30", "09:00-21:30")],
  alcampo: ["https://www.alcampo.es", "Big shop savings and click & collect.", week("09:00-22:00", "09:00-22:00")],
}
const COORDS = [
  ["Centro", "Calle Gran Vía 1", 40.4203, -3.7058],
  ["Salamanca", "Calle Alcalá 45", 40.4219, -3.6892],
  ["Chamberí", "Calle Fuencarral 120", 40.4325, -3.7036],
]
for (const [id, [site, tagline, hours]] of Object.entries(SITES)) {
  await sql`INSERT INTO store_profiles (store_id, tagline, about, website, city, hours, features, is_demo)
            VALUES (${id}, ${tagline}, ${"Sample description. The store can replace this text with its own story, services and values."},
                    ${site}, 'Madrid', ${JSON.stringify(hours)}::jsonb, ${JSON.stringify(["Parking", "Delivery", "Click & collect"])}::jsonb, true)
            ON CONFLICT (store_id) DO NOTHING`
  for (const [i, [n, addr, lat, lng]] of COORDS.entries()) {
    await sql`INSERT INTO store_locations (id, store_id, name, address, city, hours_text, lat, lng, is_demo)
              VALUES (${`demo-loc-${id}-${i + 1}`}, ${id}, ${n}, ${addr}, 'Madrid', 'Mon-Sat 09:00-21:30', ${lat}, ${lng}, true)
              ON CONFLICT (id) DO NOTHING`
  }
}
const c = await sql`SELECT (SELECT count(*) FROM store_profiles) AS profiles, (SELECT count(*) FROM store_locations) AS locations`
console.log("store profiles ready:", c[0])
