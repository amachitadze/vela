import { NextResponse } from "next/server"
import { getSession } from "@/lib/server/auth"
import { createSharedList } from "@/lib/server/repo"
import { CreateSharedListSchema } from "@/lib/server/shared-list-schema"

export const dynamic = "force-dynamic"

/** Create a share link for the signed-in user's list. The list is copied; later changes need "Update". */
export async function POST(request: Request) {
  const session = await getSession()
  if (!session) return NextResponse.json({ ok: false, reason: "login_required" }, { status: 401 })
  const text = await request.text()
  if (text.length > 200_000) return NextResponse.json({ ok: false, reason: "too_large" }, { status: 413 })
  let json: unknown
  try {
    json = JSON.parse(text)
  } catch {
    return NextResponse.json({ ok: false, reason: "invalid" }, { status: 400 })
  }
  const parsed = CreateSharedListSchema.safeParse(json)
  if (!parsed.success) return NextResponse.json({ ok: false, reason: "invalid" }, { status: 400 })
  const token = await createSharedList({
    ownerId: session.userId,
    ownerName: session.name,
    name: parsed.data.name,
    items: parsed.data.items,
    editable: parsed.data.editable,
  })
  return NextResponse.json({ ok: true, token })
}
