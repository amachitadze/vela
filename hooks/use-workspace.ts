"use client"

import { useAuthStore } from "@/lib/auth-store"
import { WORKSPACE_STORES } from "@/lib/promo"
import { usePromoStore } from "@/lib/promo-store"

/**
 * Which store a partner page is about.
 * - A store account (server partner) is locked to its own store.
 * - The super admin and demo accounts may switch between stores.
 */
export function useWorkspace() {
  const user = useAuthStore((s) => s.user)
  const activeStore = usePromoStore((s) => s.activeStore)
  const setStore = usePromoStore((s) => s.setActiveStore)

  const isSuper = user?.serverRole === "super_admin" || user?.role === "admin"
  const own =
    user?.serverRole === "partner" && user.storeId
      ? (WORKSPACE_STORES.find((s) => s.toLowerCase() === user.storeId!.toLowerCase()) ?? null)
      : null

  return { store: own ?? activeStore, locked: own !== null, isSuper, setStore }
}
