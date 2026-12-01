// One-off: build a real product list for Spain from Open Prices (barcodes + real prices)
// and Open Food Facts (names, brands, photos, nutrition). Writes data/real-products.json.
// Respects Open Food Facts rate limits (≤ 1 product request per ~0.7 s).
// Usage: node scripts/fetch-real-products.mjs
import { mkdirSync, writeFileSync } from "node:fs"

const UA = "VelaDemo/0.1 (price comparison prototype; https://vela.avma.ge)"
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const CHAINS = ["mercadona", "lidl", "carrefour", "dia", "alcampo"]

// OFF category tags -> Vela categories (first match wins)
const CATEGORY_RULES = [
  ["wine", ["en:wines"]],
  ["eggs", ["en:eggs", "en:chicken-eggs"]],
  ["oils", ["en:olive-oils", "en:vegetable-oils", "en:fats"]],
  ["fish", ["en:fishes", "en:seafood", "en:canned-fishes", "en:tunas"]],
  ["meat", ["en:meats", "en:hams", "en:sausages", "en:poultries", "en:prepared-meats"]],
  ["dairy", ["en:dairies", "en:milks", "en:cheeses", "en:yogurts", "en:butters"]],
  ["bakery", ["en:breads", "en:biscuits-and-cakes", "en:pastries", "en:viennoiseries", "en:breakfast-cereals"]],
  ["drinks", ["en:beverages", "en:waters", "en:juices", "en:sodas", "en:coffees", "en:teas", "en:beers"]],
  ["fruits", ["en:fruits", "en:fruits-based-foods", "en:dried-fruits", "en:nuts"]],
  ["vegetables", ["en:vegetables", "en:vegetables-based-foods", "en:legumes", "en:canned-vegetables"]],
  ["pantry", ["en:pastas", "en:rices", "en:cereals-and-potatoes", "en:sauces", "en:condiments", "en:sugars", "en:flours"]],
  ["snacks", ["en:snacks", "en:chocolates", "en:sweet-snacks", "en:salty-snacks", "en:confectioneries"]],
]

function chainOf(loc) {
  const n = ((loc?.osm_brand || loc?.osm_name || "") + "").toLowerCase()
  return CHAINS.find((c) => n.includes(c)) || null
}

async function getJson(url) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const r = await fetch(url, { headers: { "User-Agent": UA } })
      if (r.ok) return await r.json()
      if (r.status === 404) return null
    } catch {}
    await sleep(2000 * (attempt + 1))
  }
  return null
}

// 1) Spanish prices from Open Prices
const prices = []
for (let page = 1; page <= 20; page++) {
  const j = await getJson(
    `https://prices.openfoodfacts.org/api/v1/prices?location__osm_address_country_code=ES&size=100&order_by=-date&page=${page}`,
  )
  if (!j) break
  prices.push(...j.items)
  if (j.items.length < 100) break
}
const byCode = new Map()
for (const p of prices) {
  if (!p.product_code || !p.price) continue
  const chain = chainOf(p.location)
  if (!byCode.has(p.product_code)) byCode.set(p.product_code, { chains: {}, count: 0 })
  const e = byCode.get(p.product_code)
  e.count++
  if (chain && (!e.chains[chain] || (p.date || "") > (e.chains[chain].date || ""))) {
    e.chains[chain] = { price: Number(p.price), date: p.date, city: p.location?.osm_address_city || null }
  }
}
console.log(`open prices: ${prices.length} prices, ${byCode.size} products`)

// Prefer products seen at our chains
const codes = [...byCode.entries()]
  .sort((a, b) => Object.keys(b[1].chains).length - Object.keys(a[1].chains).length || b[1].count - a[1].count)
  .map(([code]) => code)

// 2) Product details from Open Food Facts
const fields = "code,product_name,product_name_es,product_name_en,brands,quantity,image_front_url,categories_tags,nutriscore_grade,ingredients_text_es,ingredients_text,allergens_tags,nutriments,generic_name_es,generic_name"
const products = []
const perCategory = {}
let looked = 0
for (const code of codes) {
  looked++
  const j = await getJson(`https://world.openfoodfacts.org/api/v2/product/${code}?fields=${fields}`)
  await sleep(700)
  const p = j?.product
  if (!p || !p.image_front_url) continue
  const name = p.product_name_en || p.product_name || p.product_name_es
  if (!name) continue
  const tags = p.categories_tags || []
  const rule = CATEGORY_RULES.find(([, t]) => t.some((x) => tags.includes(x)))
  if (!rule) continue
  const category = rule[0]
  perCategory[category] = (perCategory[category] || 0) + 1
  if (perCategory[category] > 8) continue
  const n = p.nutriments || {}
  products.push({
    barcode: code,
    name: name.trim(),
    brand: (p.brands || "").split(",")[0].trim() || null,
    category,
    size: p.quantity || null,
    imageUrl: p.image_front_url,
    description: p.generic_name || p.generic_name_es || null,
    ingredients: p.ingredients_text || p.ingredients_text_es || null,
    allergens: (p.allergens_tags || []).map((a) => a.replace(/^\w+:/, "")).join(", ") || "None declared",
    nutriscore: p.nutriscore_grade && /^[a-e]$/.test(p.nutriscore_grade) ? p.nutriscore_grade : null,
    nutrition: {
      calories: n["energy-kcal_100g"] ?? null,
      fat: n.fat_100g ?? null,
      carbs: n.carbohydrates_100g ?? null,
      protein: n.proteins_100g ?? null,
      salt: n.salt_100g ?? null,
    },
    realPrices: byCode.get(code).chains, // chain -> { price, date, city }
  })
  if (looked % 50 === 0) console.log(`checked ${looked}, kept ${products.length}`, perCategory)
  const full = CATEGORY_RULES.every(([c]) => (perCategory[c] || 0) >= 8)
  if (full || looked >= 1100) break
}

mkdirSync("data", { recursive: true })
writeFileSync(
  "data/real-products.json",
  JSON.stringify(
    {
      fetchedAt: new Date().toISOString(),
      sources: {
        products: "Open Food Facts (ODbL; images CC BY-SA) — https://world.openfoodfacts.org",
        prices: "Open Prices (ODbL) — https://prices.openfoodfacts.org",
      },
      products,
    },
    null,
    2,
  ),
)
console.log(`done: checked ${looked}, kept ${products.length}`, perCategory)
