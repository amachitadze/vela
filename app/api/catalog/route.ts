import { NextResponse } from "next/server"
import { hasDatabase } from "@/lib/server/db"
import { listProducts, listStores } from "@/lib/server/repo"

export const dynamic = "force-dynamic"

/** Public catalog: every product with the prices stores have entered. */
export async function GET() {
  if (!hasDatabase()) return NextResponse.json({ source: "none", products: [], stores: [] }, { status: 503 })
  const [products, stores] = await Promise.all([listProducts(), listStores()])
  return NextResponse.json(
    {
      source: "database",
      stores,
      products: products.map((p) => ({
        ...p,
        // Public view: only prices that have been entered and are in stock
        prices: p.prices.filter((pr) => pr.price !== null && pr.inStock),
      })),
    },
    { headers: { "Cache-Control": "public, s-maxage=15, stale-while-revalidate=60" } },
  )
}
