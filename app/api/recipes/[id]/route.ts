import { NextResponse } from "next/server"
import { recipeById } from "@/lib/server/mealdb"

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const recipe = await recipeById(id)
  if (!recipe) return NextResponse.json({ recipe: null }, { status: 404 })
  return NextResponse.json({ recipe }, { headers: { "Cache-Control": "public, s-maxage=86400" } })
}
