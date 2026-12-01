import { NextResponse } from "next/server"
import { getAdminSession } from "@/lib/server/auth"

export const dynamic = "force-dynamic"

/** Look up a barcode on Open Food Facts to pre-fill the Add Product form. */
export async function GET(request: Request) {
  const session = await getAdminSession()
  if (!session) return NextResponse.json({ ok: false, reason: "unauthenticated" }, { status: 401 })

  const barcode = new URL(request.url).searchParams.get("barcode") ?? ""
  if (!/^\d{6,14}$/.test(barcode)) return NextResponse.json({ ok: false, reason: "invalid" }, { status: 400 })

  const fields = "product_name,product_name_en,brands,quantity,image_front_url,generic_name"
  const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${barcode}?fields=${fields}`, {
    headers: { "User-Agent": "VelaDemo/0.1 (https://vela.avma.ge)" },
    cache: "no-store",
  }).catch(() => null)
  const j = r?.ok ? await r.json() : null
  const p = j?.product
  if (!p) return NextResponse.json({ ok: false, reason: "not_found" }, { status: 404 })

  return NextResponse.json({
    ok: true,
    product: {
      name: p.product_name_en || p.product_name || "",
      brand: (p.brands || "").split(",")[0]?.trim() || "",
      size: p.quantity || "",
      imageUrl: p.image_front_url || "",
      description: p.generic_name || "",
    },
  })
}
