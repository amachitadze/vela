// DEMO DATA — generated, not real. Fills the fields TheMealDB doesn't provide (time, servings,
// nutrition, tips, rating, reviews) so every recipe page looks complete in the investor demo.
// Values are deterministic per recipe id. Replace with real data/reviews before public launch.

const hash = (s: string) => {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}
const pick = <T,>(arr: T[], seed: number) => arr[seed % arr.length]

const KCAL: Record<string, number> = {
  Beef: 620, Lamb: 650, Goat: 600, Pork: 600, Chicken: 520, Seafood: 450, Pasta: 560, Vegetarian: 390,
  Vegan: 360, Breakfast: 410, Dessert: 430, Side: 260, Starter: 300, Miscellaneous: 480,
}

const TIPS_BY_CATEGORY: Record<string, string[]> = {
  Beef: ["Let the meat rest for 5–10 minutes before slicing so it stays juicy.", "Brown the beef in batches — a crowded pan steams instead of sears."],
  Lamb: ["Take the lamb out of the fridge 30 minutes before cooking for even results.", "A squeeze of lemon at the end brightens the rich flavour."],
  Pork: ["Pat the pork dry before cooking for a better crust.", "Rest the meat briefly before serving."],
  Chicken: ["Use thighs instead of breast for a juicier result.", "Season the chicken at least 20 minutes ahead — even better overnight."],
  Seafood: ["Buy fish on the day you cook it and keep it cold until the last minute.", "Seafood cooks fast: take it off the heat as soon as it turns opaque."],
  Pasta: ["Salt the pasta water generously — it should taste like the sea.", "Save a cup of pasta water; its starch makes the sauce silky."],
  Dessert: ["Bring butter and eggs to room temperature before you start.", "Weigh your ingredients for consistent results."],
  Vegetarian: ["Roast the vegetables until well caramelised for deeper flavour.", "A handful of fresh herbs at the end lifts the whole dish."],
  Vegan: ["A splash of lemon juice or vinegar balances plant-based dishes.", "Toast spices in a dry pan for 30 seconds to wake them up."],
  Breakfast: ["Prep the ingredients the night before for a quick morning.", "Cook eggs over gentle heat for a creamy texture."],
}
const GENERIC_TIPS = [
  "Read the whole recipe once before you start and prepare all ingredients first.",
  "Taste as you go and adjust salt at the end.",
  "Leftovers keep in the fridge for up to 3 days in an airtight container.",
  "Compare ingredient prices on Vela before shopping — the same basket can cost less at another store.",
]

const NAMES = ["Laura M.", "David K.", "Sofia R.", "Javier P.", "Elena G.", "Marco T.", "Ana L.", "Nino B.", "Carlos D.", "Lucía F.", "Giorgi K.", "Marta S."]
const COMMENTS_5 = [
  "Absolutely delicious! This will be a regular in our house.",
  "Made it for the whole family and everyone asked for seconds.",
  "Easy to follow and the result looked just like the photo.",
  "Bought everything through my Vela list — cheaper than I expected and super tasty.",
  "Perfect weeknight dinner. Will make again this week.",
]
const COMMENTS_4 = [
  "Really good! I added a little extra garlic next time.",
  "Great flavour, took me a bit longer than planned but worth it.",
  "Tasty and simple. I halved the recipe for two people.",
  "Very nice — I swapped one ingredient for what I had at home and it still worked.",
]

export type RecipeDemoInput = { id: string; category: string | null; steps: number; ingredients: number }

export function recipeDemoData({ id, category, steps, ingredients }: RecipeDemoInput) {
  const h = hash(id)
  const cat = category && KCAL[category] ? category : "Miscellaneous"

  const totalTime = Math.min(120, Math.max(15, Math.round((10 + steps * 6 + ingredients * 1.5 + (h % 4) * 5) / 5) * 5))
  const servings = pick([2, 4, 4, 4, 6], h >>> 3)

  const calories = Math.round((KCAL[cat] * (0.9 + ((h >>> 5) % 21) / 100)) / 5) * 5
  const dessert = cat === "Dessert"
  const protein = Math.round((calories * (dessert ? 0.08 : cat === "Vegan" || cat === "Vegetarian" ? 0.14 : 0.27)) / 4)
  const fat = Math.round((calories * (dessert ? 0.4 : 0.35)) / 9)
  const carbs = Math.max(5, Math.round((calories - protein * 4 - fat * 9) / 4))
  const nutritionInfo = {
    calories,
    fat,
    carbs,
    protein,
    fiber: Math.max(1, Math.round(carbs * (cat === "Vegan" || cat === "Vegetarian" ? 0.15 : 0.07))),
    sugar: Math.max(1, Math.round(carbs * (dessert ? 0.55 : 0.12))),
  }

  const tips = [...(TIPS_BY_CATEGORY[cat] ?? []), pick(GENERIC_TIPS, h >>> 7), GENERIC_TIPS[3]]
    .filter((t, i, a) => a.indexOf(t) === i)
    .slice(0, 4)

  const count = 3 + ((h >>> 9) % 3)
  const base = new Date("2026-11-25T12:00:00Z").getTime()
  let daysAgo = 2 + ((h >>> 11) % 6)
  const reviews = Array.from({ length: count }, (_, i) => {
    const s = hash(id + ":" + i)
    const rating = s % 4 === 0 ? 4 : 5
    const date = new Date(base - daysAgo * 86400000).toISOString().slice(0, 10)
    daysAgo += 3 + (s % 12)
    return {
      id: `demo-${id}-${i}`,
      user: { name: NAMES[(h + i * 5) % NAMES.length], image: "/placeholder-user.jpg" },
      rating,
      comment: pick(rating === 5 ? COMMENTS_5 : COMMENTS_4, s >>> 4),
      date,
    }
  })
  const rating = Math.round((reviews.reduce((n, r) => n + r.rating, 0) / reviews.length) * 10) / 10
  const likes = 40 + (h % 260)

  return { totalTime, servings, nutritionInfo, tips, reviews, rating, likes }
}
