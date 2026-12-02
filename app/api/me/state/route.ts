import { NextResponse } from "next/server"
import { getSession } from "@/lib/server/auth"
import { USER_STATE_KEYS, getUserState, setUserState, type UserStateKey } from "@/lib/server/repo"

export const dynamic = "force-dynamic"
const MAX_BYTES = 300_000

/** The signed-in user's personal data (lists, favourites, saved recipes, loyalty cards, …). */
export async function GET() {
  const session = await getSession()
  if (!session) return NextResponse.json({ ok: false }, { status: 401 })
  return NextResponse.json({ ok: true, state: await getUserState(session.userId) })
}

export async function PUT(request: Request) {
  const session = await getSession()
  if (!session) return NextResponse.json({ ok: false }, { status: 401 })
  const text = await request.text()
  if (text.length > MAX_BYTES) return NextResponse.json({ ok: false, reason: "too_large" }, { status: 413 })
  let body: any
  try {
    body = JSON.parse(text)
  } catch {
    return NextResponse.json({ ok: false, reason: "invalid" }, { status: 400 })
  }
  const values: Partial<Record<UserStateKey, unknown>> = {}
  for (const key of USER_STATE_KEYS) if (body && key in body) values[key] = body[key]
  if (Object.keys(values).length === 0) return NextResponse.json({ ok: false, reason: "nothing_to_save" }, { status: 400 })
  await setUserState(session.userId, values)
  return NextResponse.json({ ok: true })
}
