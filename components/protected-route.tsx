"use client"

import type React from "react"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuthStore } from "@/lib/auth-store"

interface ProtectedRouteProps {
  children: React.ReactNode
  requiredPermission?: string
}

export default function ProtectedRoute({ children, requiredPermission }: ProtectedRouteProps) {
  const { isAuthenticated, user, hasPermission } = useAuthStore()
  const router = useRouter()

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login")
    }
  }, [isAuthenticated, router])

  if (!isAuthenticated) {
    return null
  }

  if (requiredPermission) {
    // Special check for Partner-only features
    if (
      (requiredPermission === "ADD_RECIPE" || requiredPermission === "EDIT_MARKETPLACE") &&
      user?.email !== "Partner@veli.ge"
    ) {
      router.push("/login")
      return null
    }

    if (!hasPermission(requiredPermission)) {
      router.push("/login")
      return null
    }
  }

  return <>{children}</>
}
