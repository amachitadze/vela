// Creates the Vela schema and the default stores. Safe to run repeatedly.
// Usage: node scripts/db-setup.mjs
import { readFileSync } from "node:fs"
import { neon } from "@neondatabase/serverless"
import { loadEnv } from "./db-env.mjs"

loadEnv()
if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL missing (run: npx vercel env pull .env.local --environment=production)")
  process.exit(1)
}
const sql = neon(process.env.DATABASE_URL)

const STORES = [
  { id: "mercadona", name: "Mercadona", color: "#0f7a3d" },
  { id: "lidl", name: "Lidl", color: "#0050aa" },
  { id: "carrefour", name: "Carrefour", color: "#1e4fa0" },
  { id: "dia", name: "Dia", color: "#e2001a" },
  { id: "alcampo", name: "Alcampo", color: "#d6001c" },
]

const schema = readFileSync(new URL("../db/schema.sql", import.meta.url), "utf8")
  .split("\n")
  .filter((l) => !l.trim().startsWith("--"))
  .join("\n")
const statements = schema.split(";").map((s) => s.trim()).filter(Boolean)

for (const stmt of statements) await sql.query(stmt)
console.log(`schema: ${statements.length} statements applied`)

for (const s of STORES) {
  await sql`INSERT INTO stores (id, name, color) VALUES (${s.id}, ${s.name}, ${s.color})
            ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, color = EXCLUDED.color`
}
const counts = await sql`SELECT
  (SELECT count(*) FROM stores) AS stores, (SELECT count(*) FROM users) AS users,
  (SELECT count(*) FROM products) AS products, (SELECT count(*) FROM prices) AS prices`
console.log("tables ready:", counts[0])
