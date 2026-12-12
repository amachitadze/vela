import { NextResponse } from "next/server"
import { getSession } from "@/lib/server/auth"
import { deleteSharedList, getSharedList, updateSharedListItems } from "@/lib/server/repo"
import { TOKEN_RE, UpdateSharedListSchema } from "@/lib/server/shared-list-schema"

export const dynamic = "force-dynamic"

type Ctx = { params: Promise<{ token: string }> }

/** Anyone with the link can read the list (the link is the secret). Owner e-mail is never returned. */
export async function GET(_req: Request, { params }: Ctx) {
  const { token } = await params
  if (!TOKEN_RE.test(token)) return NextResponse.json({ ok: false }, { status: 404 })
  const list = await getSharedList(token)
  if (!list) return NextResponse.json({ ok: false, reason: "not_found" }, { status: 404 })
  const session = await getSession()
  const isOwner = session?.userId === list.ownerId
  const { ownerId: _omit, ...publicList } = list
  return NextResponse.json({
    ok: true,
    list: publicList,
    isOwner,
    signedIn: Boolean(session),
    canEdit: isOwner || (list.editable && Boolean(session)),
  })
}

/** Change the items: the owner always, other signed-in users only when the link allows editing. */
export async function PUT(request: Request, { params }: Ctx) {
  const { token } = await params
  if (!TOKEN_RE.test(token)) return NextResponse.json({ ok: false }, { status: 404 })
  const session = await getSession()
  if (!session) return NextResponse.json({ ok: false, reason: "login_required" }, { status: 401 })
  const list = await getSharedList(token)
  if (!list) return NextResponse.json({ ok: false, reason: "not_found" }, { status: 404 })
  if (session.userId !== list.ownerId && !list.editable) return NextResponse.json({ ok: false, reason: "read_only" }, { status: 403 })
  const text = await request.text()
  if (text.length > 200_000) return NextResponse.json({ ok: false, reason: "too_large" }, { status: 413 })
  let json: unknown
  try {
    json = JSON.parse(text)
  } catch {
    return NextResponse.json({ ok: false, reason: "invalid" }, { status: 400 })
  }
  const parsed = UpdateSharedListSchema.safeParse(json)
  if (!parsed.success) return NextResponse.json({ ok: false, reason: "invalid" }, { status: 400 })
  const updated = await updateSharedListItems(token, parsed.data.items, session.name)
  if (!updated) return NextResponse.json({ ok: false, reason: "not_found" }, { status: 404 })
  return NextResponse.json({ ok: true, updatedAt: updated.updatedAt })
}

/** Stop sharing — owner only. */
export async function DELETE(_req: Request, { params }: Ctx) {
  const { token } = await params
  if (!TOKEN_RE.test(token)) return NextResponse.json({ ok: false }, { status: 404 })
  const session = await getSession()
  if (!session) return NextResponse.json({ ok: false }, { status: 401 })
  const removed = await deleteSharedList(token, session.userId)
  return NextResponse.json({ ok: removed }, { status: removed ? 200 : 404 })
}
