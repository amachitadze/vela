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
      const r = await fetch(url, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(20000) })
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
const seen = new Set()
const MAX_PER_CATEGORY = 8
const MAX_OPEN_PRICES_CHECKS = 320

function toProduct(code, p, realPrices) {
  if (!p || !p.image_front_url) return null
  const decode = (t) => (t || "").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&#39;/g, "'").trim()
  const name = decode(p.product_name_es || p.product_name || p.product_name_en)
  // Skip names that aren't in Latin script (wrong-language entries)
  if (!name || name.length < 3 || /[^\u0000-\u024F\s.,'"()%&/+\-–·ºª°]/.test(name)) return null
  const tags = p.categories_tags || []
  const rule = CATEGORY_RULES.find(([, t]) => t.some((x) => tags.includes(x)))
  if (!rule) return null
  const n = p.nutriments || {}
  return {
    barcode: code,
    name: name.trim(),
    brand: (p.brands || "").split(",")[0].replace(/^xx:/, "").trim() || null,
    category: rule[0],
    size: p.quantity || null,
    imageUrl: p.image_front_url,
    description: p.generic_name || p.generic_name_es || null,
    ingredients: p.ingredients_text || p.ingredients_text_es || null,
    allergens: (p.allergens_tags || []).map((x) => x.replace(/^\w+:/, "")).join(", ") || "None declared",
    nutriscore: p.nutriscore_grade && /^[a-e]$/.test(p.nutriscore_grade) ? p.nutriscore_grade : null,
    nutrition: {
      calories: n["energy-kcal_100g"] ?? null,
      fat: n.fat_100g ?? null,
      carbs: n.carbohydrates_100g ?? null,
      protein: n.proteins_100g ?? null,
      salt: n.salt_100g ?? null,
    },
    realPrices,
  }
}

const seenNames = new Set()
function keep(item) {
  if (!item || seen.has(item.barcode)) return false
  const key = (item.name + "|" + (item.brand || "")).toLowerCase()
  if (seenNames.has(key)) return false
  seenNames.add(key)
  if ((perCategory[item.category] || 0) >= MAX_PER_CATEGORY) return false
  perCategory[item.category] = (perCategory[item.category] || 0) + 1
  seen.add(item.barcode)
  products.push(item)
  return true
}

function save() {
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
}

// Phase A: barcodes that have real Spanish prices
let looked = 0
for (const code of codes.slice(0, MAX_OPEN_PRICES_CHECKS)) {
  looked++
  const j = await getJson(`https://world.openfoodfacts.org/api/v2/product/${code}?fields=${fields}`)
  await sleep(700)
  keep(toProduct(code, j?.product, byCode.get(code).chains))
  if (looked % 40 === 0) {
    console.log(`phase A: checked ${looked}, kept ${products.length}`, JSON.stringify(perCategory))
    save()
  }
}
save()

// Phase B: targeted Spanish searches for thin categories (no real prices for these)
const SEARCHES = {
  wine: ["vino tinto rioja crianza", "vino blanco rueda verdejo", "cava brut nature", "vino tinto ribera del duero", "vino rosado navarra"],
  eggs: ["huevos camperos", "huevos frescos clase L", "huevos ecologicos gallinas"],
  oils: ["aceite de oliva virgen extra", "aceite de girasol", "aceite de oliva intenso", "aceite de oliva suave"],
  fish: ["atun claro en aceite de oliva", "sardinas en aceite de oliva", "mejillones en escabeche", "salmon ahumado"],
  meat: ["jamon serrano lonchas", "pechuga de pollo filetes", "chorizo extra", "lomo embuchado"],
  fruits: ["platano de canarias", "manzana golden", "naranjas de mesa", "fresas"],
  vegetables: ["tomate triturado", "garbanzos cocidos", "pimientos del piquillo", "espinacas congeladas"],
  dairy: ["leche semidesnatada", "yogur natural", "queso manchego curado", "mantequilla"],
  bakery: ["pan de molde", "magdalenas", "galletas maria", "croissant"],
  drinks: ["agua mineral natural", "zumo de naranja", "cerveza lata", "refresco de cola"],
  pantry: ["arroz redondo", "macarrones", "tomate frito", "lentejas pardinas"],
  snacks: ["patatas fritas", "chocolate con leche", "turron de jijona", "aceitunas rellenas"],
}
const TARGET = 7
const PER_QUERY = 2
for (const [category, queries] of Object.entries(SEARCHES)) {
  for (const q of queries) {
    if ((perCategory[category] || 0) >= TARGET) break
    const res = await getJson(
      `https://search.openfoodfacts.org/search?q=${encodeURIComponent(q)}&page_size=12&langs=es&fields=code`,
    )
    await sleep(1000)
    let fromQuery = 0
    for (const hit of res?.hits ?? []) {
      if (fromQuery >= PER_QUERY || (perCategory[category] || 0) >= TARGET) break
      if (!hit.code || seen.has(hit.code)) continue
      const j = await getJson(`https://world.openfoodfacts.org/api/v2/product/${hit.code}?fields=${fields}`)
      await sleep(700)
      const item = toProduct(hit.code, j?.product, {})
      if (item && item.category === category && keep(item)) fromQuery++
    }
  }
  console.log(`phase B: ${category} -> ${perCategory[category] || 0}`)
  save()
}

save()
console.log(`done: checked ${looked}, kept ${products.length}`, perCategory)
