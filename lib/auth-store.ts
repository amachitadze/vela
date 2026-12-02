import { create } from "zustand"
import { persist } from "zustand/middleware"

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

interface AuthState {
  user: User | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<{ success: boolean; message: string }>
  register: (user: RegisterData, password: string) => Promise<{ success: boolean; message: string }>
  logout: () => void
  hasPermission: (permission: string) => boolean
  /** Signs in the UI as a server-verified admin/partner (see /api/auth/admin-login) */
  setAdminUser: (admin: { userId: string; email: string; name: string; role: "super_admin" | "partner"; storeId: string | null }) => void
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
        // Simulate API call delay
        await new Promise((resolve) => setTimeout(resolve, 500))

        const user = users.find((u) => u.email === email)

        if (!user || user.password !== password) {
          return {
            success: false,
            message: "Invalid email or password",
          }
        }

        // Map roles to permissions
        const permissions = user.roles?.flatMap((role) => ROLE_PERMISSIONS[role] || []) || []

        // Create user object with role and permissions
        const userWithPermissions: User = {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          address: user.address,
          role: user.roles?.includes("admin")
            ? "admin"
            : user.roles?.includes("marketplace_manager")
              ? "partner"
              : "user",
          permissions: permissions,
          partnerStatus: user.roles?.includes("marketplace_manager") ? "approved" : null,
        }

        set({
          user: userWithPermissions,
          isAuthenticated: true,
        })

        return {
          success: true,
          message: "Login successful",
        }
      },

      register: async (userData, password) => {
        // Simulate API call delay
        await new Promise((resolve) => setTimeout(resolve, 500))

        // Check if user already exists
        if (users.some((u) => u.email === userData.email)) {
          return {
            success: false,
            message: "Email already in use",
          }
        }

        const newUser: MockUser = {
          id: `user-${Date.now()}`,
          ...userData,
          password,
          roles: ["user"], // Default role
        }

        // Add to mock database
        users = [...users, newUser]

        const { password: _, roles: __, ...userWithoutPassword } = newUser

        set({
          user: { ...userWithoutPassword, role: "user", permissions: [] },
          isAuthenticated: true,
        })

        return {
          success: true,
          message: "Registration successful",
        }
      },

      logout: () => {
        // Also end a server admin session, if any
        if (typeof window !== "undefined") {
          fetch("/api/auth/admin-logout", { method: "POST" }).catch(() => {})
        }
        set({
          user: null,
          isAuthenticated: false,
        })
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
