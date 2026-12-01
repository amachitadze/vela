import { NextResponse } from "next/server"
import { getAdminSession } from "@/lib/server/auth"
import { listActivity, listAdminUsers } from "@/lib/server/repo"

export const dynamic = "force-dynamic"

/** Super admin only: every change made in the admin area, plus admin accounts. */
export async function GET() {
  const session = await getAdminSession()
  if (!session) return NextResponse.json({ ok: false, reason: "unauthenticated" }, { status: 401 })
  if (session.role !== "super_admin") return NextResponse.json({ ok: false, reason: "forbidden" }, { status: 403 })
  const [activity, users] = await Promise.all([listActivity(300), listAdminUsers()])
  return NextResponse.json({ ok: true, activity, users })
}
