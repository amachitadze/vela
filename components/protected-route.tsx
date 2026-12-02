"use client"

import type React from "react"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuthStore } from "@/lib/auth-store"
import { useAuthHydrated } from "@/hooks/use-auth-hydrated"

interface ProtectedRouteProps {
  children: React.ReactNode
  requiredPermission?: string
}

export default function ProtectedRoute({ children, requiredPermission }: ProtectedRouteProps) {
  const { isAuthenticated, user, hasPermission } = useAuthStore()
  const hydrated = useAuthHydrated()
  const router = useRouter()

  let allowed = isAuthenticated
  if (allowed && requiredPermission) {
    // Special check for Partner-only features (demo behaviour, kept as is)
    if (
      (requiredPermission === "ADD_RECIPE" || requiredPermission === "EDIT_MARKETPLACE") &&
      user?.email?.toLowerCase() !== "partner@veli.ge" && user?.role !== "admin" && user?.role !== "partner"
    ) {
      allowed = false
    } else if (!hasPermission(requiredPermission)) {
      allowed = false
    }
  }

  // Redirect only after the auth state has been restored from storage,
  // and from an effect rather than during render.
  useEffect(() => {
    if (hydrated && !allowed) {
      router.replace("/login")
    }
  }, [hydrated, allowed, router])

  if (!hydrated || !allowed) {
    return null
  }

  return <>{children}</>
}
