import { redirect } from "next/navigation"

// Recipes now open on the blog recipe page (same layout for every recipe)
export default async function RecipeRedirect({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  redirect(`/blog/recipes/${encodeURIComponent(id)}`)
}
