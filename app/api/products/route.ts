import { NextResponse } from "next/server"
import { catalog } from "@/lib/catalog"

// Demo data: the shared catalog (lib/catalog.ts)
const products = catalog

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const query = searchParams.get("q")
  const category = searchParams.get("category")
  const id = searchParams.get("id")

  // Return a specific product by ID
  if (id) {
    const product = products.find((p) => p.id === id)
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }
    return NextResponse.json(product)
  }

  // Filter products by search query and/or category
  let filteredProducts = [...products]

  if (query) {
    filteredProducts = filteredProducts.filter((product) => product.name.toLowerCase().includes(query.toLowerCase()))
  }

  if (category) {
    filteredProducts = filteredProducts.filter((product) => product.category === category)
  }

  return NextResponse.json(filteredProducts)
}
