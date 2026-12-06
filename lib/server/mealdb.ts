import "server-only"
import type { RecipeDetail, RecipeSummary } from "@/lib/recipes"

// Free test key "1" by default; set THEMEALDB_KEY (supporter key) for public launch.
const BASE = () => `https://www.themealdb.com/api/json/v1/${process.env.THEMEALDB_KEY || "1"}`
const DAY = 60 * 60 * 24

async function get(path: string): Promise<any> {
  const r = await fetch(`${BASE()}/${path}`, { next: { revalidate: DAY } }).catch(() => null)
  if (!r?.ok) return null
  return r.json().catch(() => null)
}

/** Recipes using any of the ingredients, ranked by how many of them they use. */
export async function recipesFor(ingredients: string[], limit = 10): Promise<RecipeSummary[]> {
  const lists = await Promise.all(
    ingredients.map(async (ing) => ({ ing, meals: ((await get(`filter.php?i=${encodeURIComponent(ing)}`))?.meals ?? []) as any[] })),
  )
  const byId = new Map<string, RecipeSummary>()
  for (const { ing, meals } of lists) {
    for (const m of meals) {
      const r: RecipeSummary = byId.get(m.idMeal) ?? { id: m.idMeal, title: m.strMeal, image: m.strMealThumb, matched: [] as string[] }
      if (!r.matched.includes(ing)) r.matched.push(ing)
      byId.set(m.idMeal, r)
    }
  }
  return withDetails(
    [...byId.values()].sort((a, b) => b.matched.length - a.matched.length || a.title.localeCompare(b.title)).slice(0, limit),
  )
}

/** Spanish dishes for when there's nothing to match on. */
export async function spanishRecipes(limit = 10): Promise<RecipeSummary[]> {
  const meals = ((await get("filter.php?a=Spanish"))?.meals ?? []) as any[]
  return withDetails(meals.slice(0, limit).map((m) => ({ id: m.idMeal, title: m.strMeal, image: m.strMealThumb, matched: [] })))
}

/** Adds description, cuisine, step and ingredient counts to the recipes shown in cards. */
async function withDetails(list: RecipeSummary[]): Promise<RecipeSummary[]> {
  return Promise.all(
    list.map(async (r, i) => {
      const d = await recipeById(r.id)
      if (!d) return r
      const first = (d.instructions[0] || "").split(/(?<=[.!?])\s/)[0]
      return {
        ...r,
        description: first.length > 160 ? first.slice(0, 157) + "…" : first,
        category: d.category,
        area: d.area,
        steps: d.instructions.length,
        ingredientCount: d.ingredients.length,
        ingredientNames: d.ingredients.map((i) => i.name),
        featured: i === 0,
      }
    }),
  )
}

export async function recipeById(id: string): Promise<RecipeDetail | null> {
  if (!/^\d{1,8}$/.test(id)) return null
  const m = (await get(`lookup.php?i=${id}`))?.meals?.[0]
  if (!m) return null
  const ingredients: RecipeDetail["ingredients"] = []
  for (let i = 1; i <= 20; i++) {
    const name = (m[`strIngredient${i}`] || "").trim()
    if (name) ingredients.push({ name, measure: (m[`strMeasure${i}`] || "").trim() })
  }
  const instructions = String(m.strInstructions || "")
    .split(/\r?\n+/)
    .map((s: string) => s.replace(/^\s*(step\s*\d+[:.]?|\d+[.)])\s*/i, "").trim())
    .filter((s: string) => s.length > 2)
  return {
    id: m.idMeal,
    title: m.strMeal,
    image: m.strMealThumb,
    category: m.strCategory || null,
    area: m.strArea || m.strCountry || null,
    instructions,
    ingredients,
    youtube: m.strYoutube || null,
    source: m.strSource || null,
  }
}
