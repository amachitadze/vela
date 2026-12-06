import { NextResponse } from "next/server"
import { z } from "zod"
import { track } from "@/lib/server/promo-repo"

const Body = z.object({ id: z.string().min(1).max(40), event: z.enum(["impression", "click", "cart"]) })

// Best-effort limiter (per server instance): one counted event of each kind per visitor and campaign every few seconds.
// Real click-fraud protection (BotID, signed tokens, dedupe in the database) is needed before real money is charged.
const seen = new Map<string, number>()
const WINDOW_MS = 5000

export async function POST(request: Request) {
  const parsed = Body.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ ok: false }, { status: 400 })
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local"
  const key = `${ip}|${parsed.data.id}|${parsed.data.event}`
  const now = Date.now()
  if (seen.size > 5000) for (const [k, t] of seen) if (now - t > WINDOW_MS) seen.delete(k)
  if ((seen.get(key) ?? 0) + WINDOW_MS > now) return NextResponse.json({ ok: true, counted: false })
  seen.set(key, now)
  await track(parsed.data.id, parsed.data.event).catch(() => {})
  return NextResponse.json({ ok: true, counted: true })
}
