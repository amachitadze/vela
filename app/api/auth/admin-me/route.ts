import { NextResponse } from "next/server"
import { getAdminSession } from "@/lib/server/auth"

export const dynamic = "force-dynamic"

export async function GET() {
  const session = await getAdminSession().catch(() => null)
  if (!session) return NextResponse.json({ user: null }, { status: 401 })
  const { exp: _exp, ...user } = session
  return NextResponse.json({ user })
}
