import { NextResponse } from "next/server"
import { z } from "zod"
import { getSession } from "@/lib/server/auth"
import { toProfile, updateProfile } from "@/lib/server/repo"

const Body = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().max(40).nullable(),
  address: z.string().trim().max(300).nullable(),
})

export async function PUT(request: Request) {
  const session = await getSession()
  if (!session) return NextResponse.json({ ok: false }, { status: 401 })
  const parsed = Body.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ ok: false, reason: "invalid" }, { status: 400 })
  const user = await updateProfile(session.userId, parsed.data)
  return NextResponse.json({ ok: true, user: toProfile(user) })
}
