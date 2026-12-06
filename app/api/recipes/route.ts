import { NextResponse } from "next/server"
import { recipesFor, spanishRecipes } from "@/lib/server/mealdb"

/** GET /api/recipes?ingredients=chicken,rice — recipes ranked by matching ingredients. */
export async function GET(request: Request) {
  const raw = new URL(request.url).searchParams.get("ingredients") ?? ""
  const ingredients = raw
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter((s) => /^[a-z_]{2,40}$/.test(s))
    .slice(0, 10)
  const recipes = ingredients.length ? await recipesFor(ingredients) : await spanishRecipes()
  return NextResponse.json(
    { recipes, source: "TheMealDB" },
    { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } },
  )
}
