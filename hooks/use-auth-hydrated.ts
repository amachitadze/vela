"use client"

import { useEffect, useState } from "react"
import { useAuthStore } from "@/lib/auth-store"

/**
 * True once the persisted auth store has been restored from localStorage.
 * Until then `isAuthenticated` is always false, so auth redirects must wait
 * for this, or a signed-in user is sent to /login on every page load.
 */
export function useAuthHydrated() {
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    const unsubscribe = useAuthStore.persist.onFinishHydration(() => setHydrated(true))
    setHydrated(useAuthStore.persist.hasHydrated())
    return unsubscribe
  }, [])

  return hydrated
}
