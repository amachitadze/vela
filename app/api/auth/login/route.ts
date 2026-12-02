import { NextResponse } from "next/server"
import { z } from "zod"
import { SESSION_COOKIE, encodeSession, sessionCookieOptions, verifyPassword } from "@/lib/server/auth"
import { findUserByEmail, logActivity, toProfile, touchLogin } from "@/lib/server/repo"
import { hasDatabase } from "@/lib/server/db"

const Body = z.object({ email: z.string().email().max(200), password: z.string().min(1).max(200) })

/** One sign-in for shoppers (incl. demo users), store partners and the super admin. */
export async function POST(request: Request) {
  if (!hasDatabase()) return NextResponse.json({ ok: false, reason: "no_database" }, { status: 503 })
  const parsed = Body.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ ok: false, reason: "invalid" }, { status: 400 })

  const user = await findUserByEmail(parsed.data.email)
  if (!user || !verifyPassword(parsed.data.password, user.password_hash)) {
    return NextResponse.json({ ok: false, reason: "invalid_credentials" }, { status: 401 })
  }
  const session = { userId: user.id, email: user.email, name: user.name, role: user.role, storeId: user.store_id }
  await touchLogin(user.id)
  if (user.role !== "shopper") await logActivity(session, "auth.login", "user", user.id, null)

  const res = NextResponse.json({ ok: true, user: toProfile(user) })
  res.cookies.set(SESSION_COOKIE, encodeSession(session), sessionCookieOptions)
  return res
}
