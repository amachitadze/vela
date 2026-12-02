import { NextResponse } from "next/server"
import { z } from "zod"
import { SESSION_COOKIE, encodeSession, hashPassword, sessionCookieOptions } from "@/lib/server/auth"
import { createShopper, findUserByEmail, toProfile } from "@/lib/server/repo"
import { hasDatabase } from "@/lib/server/db"

const Body = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(200),
  password: z.string().min(6).max(200),
  phone: z.string().trim().max(40).optional().nullable(),
  address: z.string().trim().max(300).optional().nullable(),
})

/** New shopper account (shoppers can't change shared data). */
export async function POST(request: Request) {
  if (!hasDatabase()) return NextResponse.json({ ok: false, reason: "no_database" }, { status: 503 })
  const parsed = Body.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ ok: false, reason: "invalid", issues: parsed.error.issues }, { status: 400 })
  if (await findUserByEmail(parsed.data.email)) {
    return NextResponse.json({ ok: false, reason: "email_in_use" }, { status: 409 })
  }
  const user = await createShopper({ ...parsed.data, passwordHash: hashPassword(parsed.data.password) })
  const session = { userId: user.id, email: user.email, name: user.name, role: user.role, storeId: null }
  const res = NextResponse.json({ ok: true, user: toProfile(user) })
  res.cookies.set(SESSION_COOKIE, encodeSession(session), sessionCookieOptions)
  return res
}
