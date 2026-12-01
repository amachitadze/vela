import "server-only"
import { neon } from "@neondatabase/serverless"

/**
 * Neon serverless SQL client. DATABASE_URL is injected by the Vercel ↔ Neon
 * integration (and pulled into .env.local for local development).
 */
export function getSql() {
  const url = process.env.DATABASE_URL
  if (!url) throw new Error("DATABASE_URL is not set")
  return neon(url)
}

export function hasDatabase() {
  return Boolean(process.env.DATABASE_URL)
}
