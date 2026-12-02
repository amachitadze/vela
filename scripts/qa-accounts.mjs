// Temporary QA accounts for local end-to-end tests.
//   node scripts/qa-accounts.mjs create   -> creates qa-super@vela.test + qa-lidl@vela.test,
//                                            random password saved as QA_PASSWORD in .env.local (not printed)
//   node scripts/qa-accounts.mjs delete   -> removes both accounts and their activity, and QA_PASSWORD
import { randomBytes, randomUUID, scryptSync } from "node:crypto"
import { readFileSync, writeFileSync } from "node:fs"
import { neon } from "@neondatabase/serverless"
import { loadEnv } from "./db-env.mjs"

loadEnv()
const sql = neon(process.env.DATABASE_URL)
const ACCOUNTS = [
  { email: "qa-super@vela.test", name: "QA Super Admin", role: "super_admin", store: null },
  { email: "qa-lidl@vela.test", name: "QA Lidl Partner", role: "partner", store: "lidl" },
]
const mode = process.argv[2]
const env = readFileSync(".env.local", "utf8").replace(/\r?\nQA_PASSWORD=.*$/m, "")

if (mode === "create") {
  const pw = randomBytes(18).toString("base64url")
  for (const a of ACCOUNTS) {
    const salt = randomBytes(16)
    const hash = `${salt.toString("hex")}:${scryptSync(pw, salt, 64).toString("hex")}`
    await sql`INSERT INTO users (id, email, name, password_hash, role, store_id)
              VALUES (${randomUUID()}, ${a.email}, ${a.name}, ${hash}, ${a.role}, ${a.store})
              ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash`
  }
  writeFileSync(".env.local", env.trimEnd() + `\nQA_PASSWORD=${pw}\n`)
  console.log("created", ACCOUNTS.map((a) => a.email).join(", "))
} else if (mode === "delete") {
  const emails = ACCOUNTS.map((a) => a.email)
  const ids = (await sql`SELECT id FROM users WHERE email = ANY(${emails})`).map((r) => r.id)
  await sql`UPDATE prices SET updated_by = NULL WHERE updated_by = ANY(${ids})`
  await sql`DELETE FROM activity_log WHERE user_id = ANY(${ids}) OR user_email = ANY(${emails})`
  await sql`UPDATE products SET created_by = NULL WHERE created_by = ANY(${ids})`
  await sql`DELETE FROM users WHERE id = ANY(${ids})`
  writeFileSync(".env.local", env.trimEnd() + "\n")
  console.log("deleted", ids.length, "QA accounts")
} else {
  console.log("usage: node scripts/qa-accounts.mjs create|delete")
}
