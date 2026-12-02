// Create (or reset) Vela admin accounts: one Super Admin and one Partner per store.
// Run in the project folder:  node scripts/create-admin.mjs
// You can create several accounts in one run. Passwords are typed by you (shown as *)
// and stored only as a scrypt hash.
import { randomBytes, randomUUID, scryptSync } from "node:crypto"
import readline from "node:readline"
import { neon } from "@neondatabase/serverless"
import { loadEnv } from "./db-env.mjs"

loadEnv()
if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is missing in .env.local (project folder).")
  process.exit(1)
}
const sql = neon(process.env.DATABASE_URL)

const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true })
const ask = (q) => new Promise((res) => rl.question(q, (a) => res(a.trim())))
function askHidden(q) {
  return new Promise((res) => {
    const write = rl._writeToOutput
    rl._writeToOutput = (s) => (s.includes(q) ? write.call(rl, s) : write.call(rl, "*"))
    rl.question(q, (a) => {
      rl._writeToOutput = write
      process.stdout.write("\n")
      res(a)
    })
  })
}
const hash = (pw) => {
  const salt = randomBytes(16)
  return `${salt.toString("hex")}:${scryptSync(pw, salt, 64).toString("hex")}`
}

const stores = await sql`SELECT id, name FROM stores ORDER BY name`

async function createOne() {
  console.log("\n— New account —")
  console.log("  1 = Super Admin (sees and edits everything)")
  stores.forEach((s, i) => console.log(`  ${i + 2} = Partner for ${s.name}`))
  const choice = Number(await ask("Choose a number: "))
  let role = null
  let storeId = null
  if (choice === 1) role = "super_admin"
  else if (stores[choice - 2]) {
    role = "partner"
    storeId = stores[choice - 2].id
  }
  if (!role) return console.log("Unknown choice, skipped.")

  const email = (await ask("Email to sign in with: ")).toLowerCase()
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return console.log("That doesn't look like an email, skipped.")
  const name = (await ask("Name shown in the panel (e.g. Mercadona Madrid): ")) || email
  const pw1 = await askHidden("Password (at least 10 characters): ")
  const pw2 = await askHidden("Repeat password: ")
  if (pw1.length < 10) return console.log("Password too short, skipped.")
  if (pw1 !== pw2) return console.log("Passwords don't match, skipped.")

  const existing = await sql`SELECT id FROM users WHERE lower(email) = ${email}`
  if (existing.length) {
    await sql`UPDATE users SET name = ${name}, role = ${role}, store_id = ${storeId}, password_hash = ${hash(pw1)}
              WHERE id = ${existing[0].id}`
    console.log(`✓ Updated: ${email}`)
  } else {
    await sql`INSERT INTO users (id, email, name, password_hash, role, store_id)
              VALUES (${randomUUID()}, ${email}, ${name}, ${hash(pw1)}, ${role}, ${storeId})`
    console.log(`✓ Created: ${email} (${role === "super_admin" ? "Super Admin" : "Partner · " + storeId})`)
  }
}

let again = "y"
while (again.toLowerCase().startsWith("y")) {
  await createOne()
  again = await ask("\nCreate another account? (y/n): ")
}
rl.close()

const users = await sql`SELECT email, role, store_id FROM users ORDER BY role DESC, email`
console.log("\nAccounts now:")
users.forEach((u) => console.log(`  • ${u.email} — ${u.role === "super_admin" ? "Super Admin" : "Partner · " + u.store_id}`))
console.log("\nSign in at: https://vela.avma.ge/login  (after the update is merged and deployed)")
