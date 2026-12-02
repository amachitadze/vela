import { create } from "zustand"
import { persist } from "zustand/middleware"
import { useAppStore } from "./store"
import { useSubscriptionStore } from "./subscription-store"

export interface User {
  id: string
  name: string
  email: string
  phone?: string
  address?: string
  role: string
  permissions: string[]
  partnerStatus?: "pending" | "approved" | "rejected" | null
  language?: string
  /** Store a partner account manages (server-verified accounts only) */
  storeId?: string | null
  /** Role on the server: only super_admin/partner may change shared data */
  serverRole?: "super_admin" | "partner" | "shopper"
  plan?: "free" | "plus" | "pro"
  isDemo?: boolean
}

type RegisterData = Pick<User, "name" | "email" | "phone" | "address">

// Demo-only user record (password kept in plain text on purpose for the demo)
interface MockUser {
  id: string
  name: string
  email: string
  password: string
  address?: string
  phone?: string
  roles: string[]
}

/** Profile returned by the server (see lib/server/repo.ts toProfile) */
export interface ServerProfile {
  userId: string
  email: string
  name: string
  role: "super_admin" | "partner" | "shopper"
  storeId: string | null
  plan: "free" | "plus" | "pro"
  demoRoles: string[]
  phone: string | null
  address: string | null
  isDemo: boolean
}

/** UI user + permissions for a server profile. Demo roles only unlock screens, never server rights. */
export function userFromProfile(p: ServerProfile): User {
  const extra = { serverRole: p.role, plan: p.plan, isDemo: p.isDemo }
  if (p.role === "super_admin") {
    return { id: p.userId, name: p.name, email: p.email, phone: p.phone ?? undefined, address: p.address ?? undefined,
      role: "admin", permissions: Object.values(PERMISSIONS), partnerStatus: null, storeId: null, ...extra }
  }
  if (p.role === "partner") {
    return { id: p.userId, name: p.name, email: p.email, phone: p.phone ?? undefined, address: p.address ?? undefined,
      role: "partner", permissions: ROLE_PERMISSIONS.partner, partnerStatus: "approved", storeId: p.storeId, ...extra }
  }
  const roles = [p.plan === "pro" ? ["plus", "pro"] : p.plan === "plus" ? ["plus"] : [], p.demoRoles.map((r) => (r === "partner_demo" ? "partner" : r))].flat()
  const permissions = [...new Set(roles.flatMap((r) => ROLE_PERMISSIONS[r] || []))]
  const isManager = p.demoRoles.includes("marketplace_manager")
  return {
    id: p.userId, name: p.name, email: p.email, phone: p.phone ?? undefined, address: p.address ?? undefined,
    role: isManager ? "partner" : "user", permissions, partnerStatus: isManager ? "approved" : null, storeId: null, ...extra,
  }
}

interface AuthState {
  user: User | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<{ success: boolean; message: string }>
  register: (user: RegisterData, password: string) => Promise<{ success: boolean; message: string }>
  logout: () => void
  hasPermission: (permission: string) => boolean
  /** Signs in the UI as a server-verified admin/partner (see /api/auth/admin-login) */
  setAdminUser: (admin: { userId: string; email: string; name: string; role: "super_admin" | "partner"; storeId: string | null }) => void
  /** Applies a profile returned by the server (/api/auth/login, /api/auth/me) */
  setFromProfile: (profile: ServerProfile) => void
}

// Update the PERMISSIONS object to include more granular permissions
export const PERMISSIONS = {
  ADD_RECIPE: "add_recipe",
  EDIT_MARKETPLACE: "edit_marketplace",
  ADMIN: "admin",
  VIEW_PREMIUM_DEALS: "view_premium_deals",
  CREATE_UNLIMITED_LISTS: "create_unlimited_lists",
  ADVANCED_ANALYTICS: "advanced_analytics",
  AD_FREE_EXPERIENCE: "ad_free_experience",
  PARTNER_DASHBOARD: "partner_dashboard",
  PUBLISH_OFFERS: "publish_offers",
}

// Mock user for testing
const TEST_USER: MockUser = {
  id: "1",
  name: "Avtandil Machitadze",
  email: "avtandil.ma@avma.ge",
  password: "Avma123", // In a real app, this would be hashed
  address: "Georgia, Kutaisi, 4600, Agmashenebeli St N15",
  phone: "+34 612345678",
  roles: ["user", "blogger", "marketplace_manager"], // Added roles for permissions
}

// Update the ROLE_PERMISSIONS mapping to include the new user types
// Role-based permissions mapping
const ROLE_PERMISSIONS: Record<string, string[]> = {
  free: [],
  plus: [PERMISSIONS.VIEW_PREMIUM_DEALS, PERMISSIONS.CREATE_UNLIMITED_LISTS, PERMISSIONS.AD_FREE_EXPERIENCE],
  pro: [
    PERMISSIONS.VIEW_PREMIUM_DEALS,
    PERMISSIONS.CREATE_UNLIMITED_LISTS,
    PERMISSIONS.ADVANCED_ANALYTICS,
    PERMISSIONS.AD_FREE_EXPERIENCE,
  ],
  blogger: [PERMISSIONS.ADD_RECIPE],
  partner: [
    PERMISSIONS.EDIT_MARKETPLACE,
    PERMISSIONS.PARTNER_DASHBOARD,
    PERMISSIONS.PUBLISH_OFFERS,
    PERMISSIONS.ADD_RECIPE,
  ],
  marketplace_manager: [PERMISSIONS.EDIT_MARKETPLACE],
}

// Update the mock users database to include the new users
// Mock users database
let users: MockUser[] = [
  TEST_USER,
  {
    id: "free-user",
    name: "Free User",
    email: "Free@veli.ge",
    password: "Paroli0",
    address: "Georgia, Tbilisi",
    phone: "+995 555123456",
    roles: ["free"],
  },
  {
    id: "plus-user",
    name: "Plus User",
    email: "plus@veli.ge",
    password: "Paroli0",
    address: "Georgia, Batumi",
    phone: "+995 555234567",
    roles: ["free", "plus"],
  },
  {
    id: "pro-user",
    name: "Pro User",
    email: "Pro@veli.ge",
    password: "Paroli0",
    address: "Georgia, Kutaisi",
    phone: "+995 555345678",
    roles: ["free", "plus", "pro"],
  },
  {
    id: "partner-user",
    name: "Partner User",
    email: "Partner@veli.ge",
    password: "Paroli0",
    address: "Georgia, Tbilisi, Business Center",
    phone: "+995 555456789",
    roles: ["free", "partner", "blogger"],
  },
]

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,

      login: async (email, password) => {
        // Server accounts (shoppers incl. demo users, partners, super admin)
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        }).catch(() => null)
        if (res?.ok) {
          const data = await res.json()
          get().setFromProfile(data.user)
          return { success: true, message: "Login successful" }
        }
        if (res && res.status !== 503) return { success: false, message: "Invalid email or password" }

        // Fallback when the database is unavailable: built-in demo users (browser only)
        const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase())
        if (!user || user.password !== password) {
          return { success: false, message: "Invalid email or password" }
        }
        const permissions = user.roles?.flatMap((role) => ROLE_PERMISSIONS[role] || []) || []
        set({
          user: {
            id: user.id, name: user.name, email: user.email, phone: user.phone, address: user.address,
            role: user.roles?.includes("marketplace_manager") ? "partner" : "user",
            permissions, partnerStatus: user.roles?.includes("marketplace_manager") ? "approved" : null,
          },
          isAuthenticated: true,
        })
        return { success: true, message: "Login successful" }
      },

      register: async (userData, password) => {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...userData, password }),
        }).catch(() => null)
        if (res?.ok) {
          const data = await res.json()
          get().setFromProfile(data.user)
          return { success: true, message: "Registration successful" }
        }
        if (res?.status === 409) return { success: false, message: "Email already in use" }
        if (res?.status === 400) return { success: false, message: "Please check your details (password: at least 6 characters)" }
        return { success: false, message: "Registration is unavailable right now. Please try again." }
      },

      logout: () => {
        // Sign out first, so the sync never saves the cleared (empty) data to the account
        set({ user: null, isAuthenticated: false })
        if (typeof window !== "undefined") {
          fetch("/api/auth/logout", { method: "POST" }).catch(() => {})
          // Personal data belongs to the account, not the device
          useAppStore.setState({ shoppingList: [], savedLists: [], favorites: [], savedRecipes: [], searchHistory: [], deliveryDetails: null })
          useSubscriptionStore.getState().updateSubscription("free")
        }
      },

      setFromProfile: (profile) => {
        set({ user: userFromProfile(profile), isAuthenticated: true })
        const sub = useSubscriptionStore.getState()
        if (sub.currentPlan !== profile.plan) sub.updateSubscription(profile.plan)
      },

      setAdminUser: (admin) => {
        const isSuper = admin.role === "super_admin"
        set({
          user: {
            id: admin.userId,
            name: admin.name,
            email: admin.email,
            role: isSuper ? "admin" : "partner",
            permissions: isSuper ? Object.values(PERMISSIONS) : ROLE_PERMISSIONS.partner,
            partnerStatus: isSuper ? null : "approved",
            storeId: admin.storeId,
          },
          isAuthenticated: true,
        })
      },

      hasPermission: (permission) => {
        const { user } = get()
        if (!user) return false

        // Admin has all permissions
        if (user.role === "admin") return true

        // Check if the user has the specific permission
        return user.permissions?.includes(permission) || false
      },
    }),
    {
      name: "auth-storage",
    },
  ),
)
