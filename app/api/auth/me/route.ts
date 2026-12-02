import { NextResponse } from "next/server"
import { getSession } from "@/lib/server/auth"
import { findUserById, toProfile } from "@/lib/server/repo"

export const dynamic = "force-dynamic"

/** Current user's profile, fresh from the database (plan, roles, contact details). */
export async function GET() {
  const session = await getSession().catch(() => null)
  if (!session) return NextResponse.json({ user: null }, { status: 401 })
  const user = await findUserById(session.userId)
  if (!user) return NextResponse.json({ user: null }, { status: 401 })
  return NextResponse.json({ user: toProfile(user) })
}
