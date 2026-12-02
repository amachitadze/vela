// Local API permission checks with the temporary QA accounts. Prints results only, never secrets.
// Usage: node scripts/qa-api-test.mjs [productId]
import { loadEnv } from "./db-env.mjs"

loadEnv()
const BASE = "http://localhost:3000"
const pw = process.env.QA_PASSWORD
const productId = process.argv[2]
const results = []
const check = (name, ok, extra = "") => results.push(`${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  (" + extra + ")" : ""}`)

async function login(email, password) {
  const r = await fetch(`${BASE}/api/auth/admin-login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  })
  const cookie = (r.headers.get("set-cookie") || "").split(";")[0]
  return { status: r.status, cookie, body: await r.json().catch(() => ({})) }
}
const call = (path, cookie, init = {}) =>
  fetch(BASE + path, { ...init, headers: { "Content-Type": "application/json", ...(cookie ? { cookie } : {}), ...(init.headers || {}) } })

const bad = await login("qa-super@vela.test", "wrong-password-123")
check("wrong password rejected", bad.status === 401, String(bad.status))

const sup = await login("qa-super@vela.test", pw)
check("super admin login", sup.status === 200 && sup.body.user?.role === "super_admin", String(sup.status))
const lid = await login("qa-lidl@vela.test", pw)
check("partner login", lid.status === 200 && lid.body.user?.storeId === "lidl", String(lid.status))

const meAnon = await call("/api/auth/admin-me", null)
check("admin-me without session -> 401", meAnon.status === 401, String(meAnon.status))
const me = await (await call("/api/auth/admin-me", lid.cookie)).json()
check("admin-me with partner session", me.user?.email === "qa-lidl@vela.test")

const forged = await call("/api/auth/admin-me", lid.cookie.replace(/.$/, (c) => (c === "A" ? "B" : "A")))
check("tampered cookie rejected", forged.status === 401, String(forged.status))

const actP = await call("/api/admin/activity", lid.cookie)
check("partner cannot read activity -> 403", actP.status === 403, String(actP.status))
const actS = await call("/api/admin/activity", sup.cookie)
check("super admin reads activity", actS.status === 200, String(actS.status))

const body = (storeId) => JSON.stringify({ productId: productId || "x", storeId, price: 1.11, originalPrice: null, inStock: true })
const anonPut = await call("/api/admin/prices", null, { method: "PUT", body: body("lidl") })
check("price change without session -> 401", anonPut.status === 401, String(anonPut.status))
const otherStore = await call("/api/admin/prices", lid.cookie, { method: "PUT", body: body("mercadona") })
check("partner cannot edit another store -> 403", otherStore.status === 403, String(otherStore.status))
const badPrice = await call("/api/admin/prices", lid.cookie, {
  method: "PUT",
  body: JSON.stringify({ productId: productId || "x", storeId: "lidl", price: 2, originalPrice: 1, inStock: true }),
})
check("offer lower than price rejected -> 400", badPrice.status === 400, String(badPrice.status))

if (productId) {
  const own = await call("/api/admin/prices", lid.cookie, { method: "PUT", body: body("lidl") })
  check("partner edits own store price", own.status === 200, String(own.status))
  const supAny = await call("/api/admin/prices", sup.cookie, { method: "PUT", body: body("mercadona") })
  check("super admin edits any store price", supAny.status === 200, String(supAny.status))
  const cat = await (await call("/api/catalog", null)).json()
  const p = cat.products.find((x) => x.id === productId)
  const lidl = p?.prices.find((x) => x.storeId === "lidl")
  check("public catalog shows the new price", lidl?.price === 1.11, lidl ? String(lidl.price) : "missing")
}

console.log(results.join("\n"))
