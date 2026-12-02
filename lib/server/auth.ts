import "server-only"
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto"
import { cookies } from "next/headers"

export type AdminRole = "super_admin" | "partner"
export type Role = AdminRole | "shopper"

export interface Session {
  userId: string
  email: string
  name: string
  role: Role
  storeId: string | null
  /** Expiry, seconds since epoch */
  exp: number
}

/** A session that may change shared data (Super Admin or store partner). */
export type AdminSession = Session & { role: AdminRole }

export const SESSION_COOKIE = "vela_admin"
const SESSION_TTL_SECONDS = 60 * 60 * 12 // 12 hours

// ---- passwords (scrypt, salt:hash in hex) ----

export function hashPassword(password: string): string {
  const salt = randomBytes(16)
  const hash = scryptSync(password, salt, 64)
  return `${salt.toString("hex")}:${hash.toString("hex")}`
}

export function verifyPassword(password: string, stored: string): boolean {
  const [saltHex, hashHex] = stored.split(":")
  if (!saltHex || !hashHex) return false
  const expected = Buffer.from(hashHex, "hex")
  const actual = scryptSync(password, Buffer.from(saltHex, "hex"), expected.length)
  return expected.length === actual.length && timingSafeEqual(expected, actual)
}

// ---- signed session cookie (HMAC-SHA256) ----

function secret(): string {
  const s = process.env.SESSION_SECRET
  if (!s || s.length < 32) throw new Error("SESSION_SECRET is not set (min 32 chars)")
  return s
}

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(payload).digest("base64url")
}

export function encodeSession(data: Omit<Session, "exp">): string {
  const session: Session = { ...data, exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS }
  const payload = Buffer.from(JSON.stringify(session)).toString("base64url")
  return `${payload}.${sign(payload)}`
}

export function decodeSession(token: string | undefined): Session | null {
  if (!token) return null
  const [payload, signature] = token.split(".")
  if (!payload || !signature) return null
  const expected = Buffer.from(sign(payload))
  const given = Buffer.from(signature)
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null
  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString()) as Session
    if (session.exp < Math.floor(Date.now() / 1000)) return null
    return session
  } catch {
    return null
  }
}

export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: SESSION_TTL_SECONDS,
}

/** Any signed-in user (shopper, partner or super admin). */
export async function getSession(): Promise<Session | null> {
  const store = await cookies()
  return decodeSession(store.get(SESSION_COOKIE)?.value)
}

/** Only sessions allowed to change shared data; shoppers get null. */
export async function getAdminSession(): Promise<AdminSession | null> {
  const s = await getSession()
  return s && (s.role === "super_admin" || s.role === "partner") ? (s as AdminSession) : null
}

/** Can this session change prices for the given store? */
export function canEditStore(session: AdminSession, storeId: string): boolean {
  return session.role === "super_admin" || (session.role === "partner" && session.storeId === storeId)
}
