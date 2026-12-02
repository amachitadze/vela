// Interactive: create or reset a Super Admin or Partner account.
// Passwords are typed by you in the terminal (hidden) and stored only as a scrypt hash.
// Usage: node scripts/create-admin.mjs
import { randomBytes, randomUUID, scryptSync } from "node:crypto"
import readline from "node:readline"
import { neon } from "@neondatabase/serverless"
import { loadEnv } from "./db-env.mjs"

loadEnv()
if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL missing in .env.local")
  process.exit(1)
}
const sql = neon(process.env.DATABASE_URL)

const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true })
const ask = (q) => new Promise((res) => rl.question(q, (a) => res(a.trim())))

function askHidden(q) {
  return new Promise((res) => {
    const write = rl._writeToOutput
    rl._writeToOutput = (s) => { if (s.includes(q)) write.call(rl, s); else write.call(rl, "*") }
    rl.question(q, (a) => { rl._writeToOutput = write; process.stdout.write("\n"); res(a) })
  })
}

const hash = (pw) => {
  const salt = randomBytes(16)
  return `${salt.toString("hex")}:${scryptSync(pw, salt, 64).toString("hex")}`
}

const stores = await sql`SELECT id, name FROM stores ORDER BY name`
console.log("\nCreate a Vela admin account")
console.log("Roles: 1 = Super Admin (sees and edits everything), 2 = Partner (one store)")
const roleChoice = await ask("Role [1/2]: ")
const role = roleChoice === "1" ? "super_admin" : roleChoice === "2" ? "partner" : null
if (!role) { console.error("Choose 1 or 2"); process.exit(1) }

let storeId = null
if (role === "partner") {
  stores.forEach((s, i) => console.log(`  ${i + 1} = ${s.name}`))
  const n = Number(await ask("Store number: "))
  storeId = stores[n - 1]?.id
  if (!storeId) { console.error("Unknown store"); process.exit(1) }
}

const email = (await ask("Email (login): ")).toLowerCase()
if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { console.error("Invalid email"); process.exit(1) }
const name = (await ask("Display name: ")) || email
const pw1 = await askHidden("Password (min 10 chars): ")
const pw2 = await askHidden("Repeat password: ")
rl.close()
if (pw1.length < 10) { console.error("Password too short"); process.exit(1) }
if (pw1 !== pw2) { console.error("Passwords do not match"); process.exit(1) }

const existing = await sql`SELECT id FROM users WHERE lower(email) = ${email}`
if (existing.length) {
  await sql`UPDATE users SET name = ${name}, role = ${role}, store_id = ${storeId}, password_hash = ${hash(pw1)}
            WHERE id = ${existing[0].id}`
  console.log(`Updated ${role} account ${email}${storeId ? " (" + storeId + ")" : ""}`)
} else {
  await sql`INSERT INTO users (id, email, name, password_hash, role, store_id)
            VALUES (${randomUUID()}, ${email}, ${name}, ${hash(pw1)}, ${role}, ${storeId})`
  console.log(`Created ${role} account ${email}${storeId ? " (" + storeId + ")" : ""}`)
}
