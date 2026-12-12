"use client"

import { useEffect, useRef } from "react"
import { useAuthStore } from "@/lib/auth-store"
import { useAppStore } from "@/lib/store"
import { useAuthHydrated } from "@/hooks/use-auth-hydrated"
import { usePersistHydrated } from "@/hooks/use-persist-hydrated"

// Personal data kept on the server for signed-in users (see /api/me/state)
const KEYS = ["shoppingList", "savedLists", "orders", "favorites", "savedRecipes", "searchHistory", "deliveryDetails"] as const
type Key = (typeof KEYS)[number]
type Slice = Partial<Record<Key, any>>

const LAST_USER = "vela_sync_user"

const unionBy = <T,>(a: T[] = [], b: T[] = [], key: (x: T) => string) => {
  const seen = new Set(a.map(key))
  return [...a, ...b.filter((x) => !seen.has(key(x)))]
}

/** First sign-in on this device: keep everything (server first, then guest items not on the server). */
function mergeGuest(local: Slice, server: Slice): Slice {
  return {
    shoppingList: unionBy(server.shoppingList, local.shoppingList, (i: any) => i.productId),
    savedLists: unionBy(server.savedLists, local.savedLists, (l: any) => l.id),
    orders: unionBy(server.orders, local.orders, (o: any) => o.id),
    favorites: unionBy(server.favorites, local.favorites, (p: any) => p.id),
    savedRecipes: unionBy(server.savedRecipes, local.savedRecipes, (r: any) => r.id),
    searchHistory: [...new Set([...(server.searchHistory ?? []), ...(local.searchHistory ?? [])])].slice(0, 10),
    deliveryDetails: server.deliveryDetails ?? local.deliveryDetails ?? null,
  }
}

/** Returning user on this device: the server copy is the truth. */
function pickServer(local: Slice, server: Slice): Slice {
  return Object.fromEntries(KEYS.map((k) => [k, server[k] !== undefined ? server[k] : local[k]])) as Slice
}

/**
 * Keeps a signed-in user's lists, favourites, saved recipes and search history on the server,
 * so they follow the account across devices. Guests keep using the browser only.
 */
export default function UserSync() {
  const authReady = useAuthHydrated()
  const appReady = usePersistHydrated(useAppStore)
  const userId = useAuthStore((s) => s.user?.id ?? null)
  const syncedFor = useRef<string | null>(null)
  const applying = useRef(false)
  const pending = useRef<Slice>({})
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const flush = () => {
    const body = pending.current
    pending.current = {}
    // Never save after sign-out (the device copy is cleared then)
    if (Object.keys(body).length === 0 || !useAuthStore.getState().isAuthenticated) return
    fetch("/api/me/state", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(
      () => {},
    )
  }

  // Pull (and merge) when a user is signed in
  useEffect(() => {
    if (!authReady || !appReady) return
    if (!userId) {
      syncedFor.current = null
      pending.current = {}
      if (timer.current) clearTimeout(timer.current)
      return
    }
    if (syncedFor.current === userId) return
    let cancelled = false
    ;(async () => {
      const me = await fetch("/api/auth/me").catch(() => null)
      if (cancelled || !me) return
      if (me.status === 401) {
        // Session expired, or an old browser-only sign-in: sign out locally
        useAuthStore.setState({ user: null, isAuthenticated: false })
        return
      }
      if (!me.ok) return // database unavailable: keep working locally
      const { user: profile } = await me.json()
      useAuthStore.getState().setFromProfile(profile)

      const res = await fetch("/api/me/state").catch(() => null)
      if (cancelled || !res?.ok) return
      const server: Slice = (await res.json()).state ?? {}
      const local = useAppStore.getState() as unknown as Slice
      const firstHere = localStorage.getItem(LAST_USER) !== profile.userId
      const next = firstHere ? mergeGuest(local, server) : pickServer(local, server)

      applying.current = true
      useAppStore.setState(next as any)
      applying.current = false
      localStorage.setItem(LAST_USER, profile.userId)
      syncedFor.current = profile.userId
      if (firstHere) {
        pending.current = next
        flush()
      }
    })()
    return () => {
      cancelled = true
    }
  }, [authReady, appReady, userId])

  // Push changes (debounced)
  useEffect(() => {
    const unsubscribe = useAppStore.subscribe((state: any, prev: any) => {
      if (applying.current || !syncedFor.current || !useAuthStore.getState().isAuthenticated) return
      let changed = false
      for (const k of KEYS) {
        if (state[k] !== prev[k]) {
          pending.current[k] = state[k]
          changed = true
        }
      }
      if (!changed) return
      if (timer.current) clearTimeout(timer.current)
      timer.current = setTimeout(flush, 800)
    })
    const onHide = () => flush()
    window.addEventListener("pagehide", onHide)
    return () => {
      unsubscribe()
      window.removeEventListener("pagehide", onHide)
    }
  }, [])

  return null
}
