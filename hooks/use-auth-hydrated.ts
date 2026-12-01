"use client"

import { useAuthStore } from "@/lib/auth-store"
import { usePersistHydrated } from "@/hooks/use-persist-hydrated"

/**
 * True once the persisted auth store has been restored from localStorage.
 * Until then `isAuthenticated` is always false, so auth redirects must wait
 * for this, or a signed-in user is sent to /login on every page load.
 */
export function useAuthHydrated() {
  return usePersistHydrated(useAuthStore)
}
